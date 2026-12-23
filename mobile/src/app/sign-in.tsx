import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { useRef, useState, type ComponentProps, type ComponentRef } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Brand, Button, Heading, Txt } from "@/components/ui";
import { APPLE_SIGN_IN, localMode, supabaseConfigured } from "@/lib/config";
import { useLayout } from "@/lib/layout";
import { useSession } from "@/lib/session";
import { FixedTheme, useTheme } from "@/lib/theme";

function Field({ label, ...input }: ComponentProps<typeof TextInput> & { label: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <Txt size={14} weight={600}>{label}</Txt>
      <TextInput accessibilityLabel={label} placeholderTextColor={t.muted} autoCapitalize="none" autoCorrect={false} {...input} style={[s.input, { color: t.text, backgroundColor: t.panel, borderColor: t.field, borderRadius: t.radius }]} />
    </View>
  );
}

function SignIn() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { tablet, wide } = useLayout();
  const session = useSession();
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState<"" | "form" | "google" | "apple">("");
  const [note, setNote] = useState<{ error?: string; message?: string }>({});
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const run = async (kind: "form" | "google" | "apple", action: () => Promise<{ error?: string; message?: string }>) => {
    setBusy(kind);
    setNote({});
    try {
      setNote(await action());
    } catch {
      setNote({ error: "Something went wrong. Please try again." });
    } finally {
      setBusy("");
    }
  };

  const submit = () => {
    const address = email.trim().toLowerCase();
    if (creating && !name.trim()) return setNote({ error: "Enter your name." });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address)) return setNote({ error: "Enter a valid email address." });
    if (!password) return setNote({ error: "Enter your password." });
    if (creating && password.length < 8) return setNote({ error: "Use at least eight characters for your password." });
    void run("form", () => (creating ? session.signUp(name.trim(), address, password) : session.signIn(address, password)));
  };

  const apple = Platform.OS === "ios" && APPLE_SIGN_IN;
  const form = (
    <>
      {supabaseConfigured && (
        <>
          <View style={{ gap: 14 }}>
            {creating && <Field label="Name" value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" autoComplete="name" />}
            <Field label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" autoComplete="email" returnKeyType="next" onSubmitEditing={() => passwordRef.current?.focus()} submitBehavior="submit" />
            <Field ref={passwordRef} label="Password" value={password} onChangeText={setPassword} placeholder={creating ? "At least eight characters" : "Your password"} secureTextEntry autoComplete={creating ? "new-password" : "current-password"} returnKeyType="go" onSubmitEditing={submit} />
            {note.error ? <Txt size={14} color={t.danger} accessibilityRole="alert">{note.error}</Txt> : null}
            {note.message ? <Txt size={14} color={t.accent} accessibilityRole="alert">{note.message}</Txt> : null}
            <Button label={creating ? "Create account" : "Sign in"} busy={busy === "form"} onPress={submit} />
          </View>
          <Txt size={14} color={t.muted} style={s.or}>or continue with</Txt>
          <View style={{ flexDirection: "row", gap: 10 }}>
            <Button quiet grow label="Google" busy={busy === "google"} onPress={() => run("google", () => session.signInWith("google"))} />
            {apple && <Button quiet grow label="Apple" busy={busy === "apple"} onPress={() => run("apple", () => session.signInWith("apple"))} />}
          </View>
          <Pressable accessibilityRole="button" onPress={() => { setCreating((v) => !v); setNote({}); }} style={s.switch}>
            <Txt weight={600} color={t.accent}>{creating ? "Already have an account? Sign in" : "New here? Create an account"}</Txt>
          </Pressable>
        </>
      )}
      {localMode && (
        <View style={{ gap: 14 }}>
          <Txt color={t.muted}>Development mode. This signs in to a website running on your computer, with sample videos.</Txt>
          <Button label="Continue as viewer" onPress={session.signInLocally} />
        </View>
      )}
      {!supabaseConfigured && !localMode && <Txt color={t.muted}>Sign-in isn&apos;t set up in this version of the app.</Txt>}
    </>
  );
  const shell = { style: { flex: 1, backgroundColor: t.bg }, behavior: Platform.OS === "ios" ? "padding" : "height" } as const;
  const welcome = tablet && <Heading size={34} style={{ marginBottom: 22 }}>{creating ? "Create your account" : "Welcome back"}</Heading>;

  if (wide) {
    return (
      <KeyboardAvoidingView {...shell}>
        <View style={{ flex: 1, flexDirection: "row" }}>
          <View style={[s.side, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 40, paddingLeft: insets.left + 48 }]}>
            <Image source={require("../../assets/sign-in.jpg")} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
            <LinearGradient colors={["rgba(16,14,14,0.6)", "rgba(16,14,14,0.05)", "rgba(16,14,14,0.82)"]} locations={[0, 0.35, 1]} style={StyleSheet.absoluteFill} />
            <Brand color="#ffffff" />
            <Heading size={64} color="#ffffff">{"Your stories.\nYour screen."}</Heading>
          </View>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={[s.center, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24, paddingRight: insets.right + 32 }]} keyboardShouldPersistTaps="handled">
            <View style={s.form}>{welcome}{form}</View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    );
  }
  return (
    <KeyboardAvoidingView {...shell}>
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} keyboardShouldPersistTaps="handled">
        <View style={[s.photo, tablet && { height: 560 }]}>
          <Image source={require("../../assets/sign-in.jpg")} style={StyleSheet.absoluteFill} contentFit="cover" accessible={false} />
          <LinearGradient colors={["rgba(16,14,14,0.62)", "rgba(16,14,14,0.1)", t.bg]} locations={[0, 0.38, 1]} style={StyleSheet.absoluteFill} />
        </View>
        <View style={[s.content, tablet && { paddingHorizontal: 48 }, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 16 }]}>
          <Brand color="#ffffff" />
          <Heading size={tablet ? 64 : 40} style={tablet ? { marginTop: 250, marginBottom: 56 } : { marginTop: 84, marginBottom: 22 }}>{"Your stories.\nYour screen."}</Heading>
          {tablet ? <View style={s.form}>{welcome}{form}</View> : form}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

/** Before sign-in the app always looks like Cinema. */
export default function SignInScreen() {
  return <FixedTheme id="cinema"><SignIn /></FixedTheme>;
}

const s = StyleSheet.create({
  photo: { position: "absolute", left: 0, right: 0, top: 0, height: 330 },
  side: { flex: 1.15, paddingRight: 32, justifyContent: "space-between", overflow: "hidden" },
  center: { flexGrow: 1, justifyContent: "center", alignItems: "center", paddingLeft: 32 },
  form: { width: "100%", maxWidth: 420, alignSelf: "center" },
  content: { flex: 1, paddingHorizontal: 24 },
  input: { minHeight: 50, paddingHorizontal: 14, borderWidth: 1, fontFamily: "Inter_400Regular", fontSize: 16 },
  or: { textAlign: "center", marginTop: 18, marginBottom: 12 },
  switch: { minHeight: 48, marginTop: "auto", alignItems: "center", justifyContent: "center" },
});
