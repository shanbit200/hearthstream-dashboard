import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Linking from "expo-linking";
import * as WebBrowser from "expo-web-browser";
import { createContext, use, useCallback, useEffect, useMemo, useState, type PropsWithChildren } from "react";
import { API_URL, localMode } from "./config";
import { supabase } from "./supabase";

const LOCAL_KEY = "hs_local_session";

type Result = { error?: string; message?: string };

type Session = {
  loading: boolean;
  signedIn: boolean;
  /** A fresh access token for the website's API, or null when signed out. */
  getToken(): Promise<string | null>;
  signIn(email: string, password: string): Promise<Result>;
  signUp(name: string, email: string, password: string): Promise<Result>;
  signInWith(provider: "google" | "apple"): Promise<Result>;
  signInLocally(): Promise<void>;
  signOut(): Promise<void>;
};

const Context = createContext<Session | null>(null);

export function useSession(): Session {
  const value = use(Context);
  if (!value) throw new Error("useSession must be used inside SessionProvider");
  return value;
}

const notConfigured: Result = { error: "Sign-in isn't set up in this version of the app." };
const offline = "Couldn't reach the sign-in service. Check your internet connection.";
const isNetwork = (e: { name?: string; status?: number }) => e.name === "AuthRetryableFetchError" || e.status === 0;

export function SessionProvider({ children }: PropsWithChildren) {
  const [loading, setLoading] = useState(true);
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    if (!supabase) {
      AsyncStorage.getItem(LOCAL_KEY)
        .then((v) => setSignedIn(localMode && v === "1"))
        .finally(() => setLoading(false));
      return;
    }
    // Fires once with the saved session, then on every change.
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const getToken = useCallback(async () => {
    if (!supabase) return localMode ? "local-viewer" : null;
    const { data } = await supabase.auth.getSession();
    return data.session?.access_token ?? null;
  }, []);

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut({ scope: "local" });
    else await AsyncStorage.removeItem(LOCAL_KEY);
    setSignedIn(false);
  }, []);

  const value = useMemo<Session>(
    () => ({
      loading,
      signedIn,
      getToken,
      signOut,
      async signIn(email, password) {
        if (!supabase) return notConfigured;
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (!error) return {};
        if (isNetwork(error)) return { error: offline };
        if (error.code === "email_not_confirmed") return { error: "Confirm your email first, using the link we sent you." };
        return { error: "That email and password don't match an account." };
      },
      async signUp(name, email, password) {
        if (!supabase) return notConfigured;
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { name }, emailRedirectTo: `${API_URL}/login` },
        });
        if (error) return { error: isNetwork(error) ? offline : error.message };
        return data.session ? {} : { message: "Check your email to confirm your account, then sign in here." };
      },
      async signInWith(provider) {
        if (!supabase) return notConfigured;
        const failed = { error: `Couldn't sign in with ${provider === "google" ? "Google" : "Apple"}. Please try again.` };
        const redirectTo = Linking.createURL("auth-callback");
        const { data, error } = await supabase.auth.signInWithOAuth({
          provider,
          options: { redirectTo, skipBrowserRedirect: true },
        });
        if (error || !data.url) return failed;
        const result = await WebBrowser.openAuthSessionAsync(data.url, redirectTo);
        if (result.type !== "success") return {}; // They closed the browser.
        const code = Linking.parse(result.url).queryParams?.code;
        if (typeof code !== "string") return failed;
        return (await supabase.auth.exchangeCodeForSession(code)).error ? failed : {};
      },
      async signInLocally() {
        if (!localMode) return;
        await AsyncStorage.setItem(LOCAL_KEY, "1");
        setSignedIn(true);
      },
    }),
    [loading, signedIn, getToken, signOut],
  );

  return <Context value={value}>{children}</Context>;
}
