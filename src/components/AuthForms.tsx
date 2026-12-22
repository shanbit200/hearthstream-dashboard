"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { localSignIn, signIn, signInWithGoogle, signUp, type AuthState } from "@/app/actions/auth";

function GoogleButton({ next }: { next?: string | null }) {
  return (
    <form action={signInWithGoogle}>
      {next && <input type="hidden" name="next" value={next} />}
      <button className="auth-google" type="submit">
        <span className="gmark" aria-hidden="true">G</span> Continue with Google
      </button>
    </form>
  );
}

function Password({ name, label, autoComplete }: { name: string; label: string; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <label className="field">
      <span>{label}</span>
      <div className="auth-password">
        <input required name={name} type={show ? "text" : "password"} autoComplete={autoComplete} minLength={autoComplete === "new-password" ? 8 : undefined} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"}>
          {show ? "Hide" : "Show"}
        </button>
      </div>
    </label>
  );
}

export function LoginForm({ googleError, next }: { googleError: boolean; next: string | null }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(signIn, {});
  return (
    <>
      <GoogleButton next={next} />
      <div className="auth-divider">or sign in with email</div>
      <form className="auth-form" action={action}>
        {next && <input type="hidden" name="next" value={next} />}
        <label className="field">
          <span>Email address</span>
          <input required name="email" type="email" autoComplete="email" placeholder="you@example.com" />
        </label>
        <Password name="password" label="Password" autoComplete="current-password" />
        <p className="auth-error" role="alert">{state.error ?? (googleError ? "Google sign-in didn't finish. Try again." : "")}</p>
        <button className="btn auth-submit" type="submit" disabled={pending}>
          {pending ? "Signing in…" : "Sign in"}
        </button>
      </form>
      <p className="auth-switch">
        New to HearthStream? <Link className="auth-link" href="/signup">Create an account</Link>
      </p>
    </>
  );
}

export function SignupForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(signUp, {});
  if (state.message) {
    return (
      <div className="note" role="status">
        {state.message} <Link className="auth-link" href="/login">Go to sign in</Link>
      </div>
    );
  }
  return (
    <>
      <GoogleButton />
      <div className="auth-divider">or sign up with email</div>
      <form className="auth-form" action={action}>
        <label className="field">
          <span>Your name</span>
          <input required name="name" autoComplete="name" placeholder="e.g. Asha Rao" maxLength={60} />
        </label>
        <label className="field">
          <span>Email address</span>
          <input required name="email" type="email" autoComplete="email" placeholder="you@example.com" />
        </label>
        <Password name="password" label="Password" autoComplete="new-password" />
        <Password name="confirm" label="Confirm password" autoComplete="new-password" />
        <p className="auth-error" role="alert">{state.error}</p>
        <button className="btn auth-submit" type="submit" disabled={pending}>
          {pending ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="auth-switch">
        Already have an account? <Link className="auth-link" href="/login">Sign in</Link>
      </p>
    </>
  );
}

export function LocalLogin({ next = null }: { next?: string | null }) {
  return (
    <>
      <div className="auth-demo-notice">
        <span aria-hidden="true">ⓘ</span>
        <span>
          <strong>Local development mode.</strong> Supabase isn&apos;t configured yet, so sign-in is one click and data stays in
          <code> .data/</code> on this computer.
        </span>
      </div>
      <div className="auth-local">
        <form action={localSignIn.bind(null, "admin", next)}>
          <button className="btn auth-submit" type="submit">Continue as admin</button>
        </form>
        <form action={localSignIn.bind(null, "viewer", next)}>
          <button className="btn secondary auth-submit" type="submit">Continue as viewer</button>
        </form>
      </div>
    </>
  );
}
