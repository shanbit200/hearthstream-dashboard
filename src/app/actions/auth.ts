"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { LOCAL_SESSION_COOKIE } from "@/lib/auth";
import { localMode } from "@/lib/config";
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
  redirect("/");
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

export async function signInWithGoogle(): Promise<void> {
  if (localMode) return;
  const origin = (await headers()).get("origin") ?? process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback` },
  });
  if (error || !data.url) redirect("/login?error=google");
  redirect(data.url);
}

export async function localSignIn(role: "admin" | "viewer"): Promise<void> {
  if (!localMode) return;
  (await cookies()).set(LOCAL_SESSION_COOKIE, role, { httpOnly: true, sameSite: "lax", path: "/" });
  redirect(role === "admin" ? "/studio" : "/");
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
