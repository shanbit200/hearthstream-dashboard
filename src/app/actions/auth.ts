"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { AFTER_LOGIN_COOKIE, afterLogin } from "@/lib/after-login";
import { getCurrentUser, LOCAL_SESSION_COOKIE } from "@/lib/auth";
import { localMode } from "@/lib/config";
import { repo } from "@/lib/data";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type AuthState = { error?: string; message?: string };

const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);

export async function signIn(_: AuthState, form: FormData): Promise<AuthState> {
  if (localMode) return { error: "Local mode: use the buttons below to sign in." };
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!emailOk(email)) return { error: "Enter a valid email address." };
  if (!password) return { error: "Enter your password." };

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { error: "That email and password don't match an account." };
  redirect(afterLogin(form.get("next")) ?? "/");
}

export async function signUp(_: AuthState, form: FormData): Promise<AuthState> {
  if (localMode) return { error: "Local mode: use the buttons below to sign in." };
  const name = String(form.get("name") ?? "").trim();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  const confirm = String(form.get("confirm") ?? "");
  if (!name) return { error: "Enter your name." };
  if (!emailOk(email)) return { error: "Enter a valid email address." };
  if (password.length < 8) return { error: "Use at least eight characters for your password." };
  if (password !== confirm) return { error: "Passwords do not match." };

  const origin = (await headers()).get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name }, emailRedirectTo: `${origin}/auth/callback` },
  });
  if (error) return { error: error.message };
  if (!data.session) return { message: "Check your email to confirm your account, then sign in." };
  redirect("/");
}

export async function signInWithGoogle(form: FormData): Promise<void> {
  if (localMode) return;
  const next = afterLogin(form.get("next"));
  const jar = await cookies();
  if (next) jar.set(AFTER_LOGIN_COOKIE, next, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", maxAge: 600 });
  else jar.delete(AFTER_LOGIN_COOKIE);
  const origin = (await headers()).get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback` },
  });
  if (error || !data.url) redirect("/login?error=google");
  redirect(data.url);
}

export async function localSignIn(role: "admin" | "viewer", next: string | null): Promise<void> {
  if (!localMode) return;
  (await cookies()).set(LOCAL_SESSION_COOKIE, role, { httpOnly: true, sameSite: "lax", path: "/" });
  redirect(afterLogin(next) ?? (role === "admin" ? "/studio" : "/"));
}

export async function signOut(): Promise<void> {
  if (localMode) {
    (await cookies()).delete(LOCAL_SESSION_COOKIE);
  } else {
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  redirect("/login");
}

/** Permanently deletes the signed-in person's own account. */
export async function deleteAccount(_: AuthState, form: FormData): Promise<AuthState> {
  if (form.get("confirm") !== "on") return { error: "Tick the box to confirm." };
  const user = await getCurrentUser();
  if (!user) return { error: "You're signed out. Reload this page and sign in again." };
  try {
    await repo.deleteAccount(user.id);
  } catch (e) {
    const message = e instanceof Error ? e.message : "";
    if (/only admin/i.test(message)) return { error: message };
    console.error("Delete account:", e);
    return { error: "Your account wasn't deleted because something went wrong. Please try again." };
  }
  if (localMode) {
    (await cookies()).delete(LOCAL_SESSION_COOKIE);
  } else {
    // The account is gone, so this only clears the session from this browser.
    const supabase = await createSupabaseServerClient();
    await supabase.auth.signOut({ scope: "local" });
  }
  redirect("/delete-account?deleted=1");
}
