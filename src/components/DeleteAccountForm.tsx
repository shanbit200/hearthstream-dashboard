"use client";

import { useActionState } from "react";
import { deleteAccount, type AuthState } from "@/app/actions/auth";

export function DeleteAccountForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(deleteAccount, {});
  return (
    <form action={action}>
      <label className="confirm-line">
        <input required type="checkbox" name="confirm" />
        <span>I understand that my account will be permanently deleted and can&apos;t be recovered.</span>
      </label>
      {state.error && <p className="auth-error" role="alert">{state.error}</p>}
      <button className="btn danger" type="submit" disabled={pending}>
        {pending ? "Deleting…" : "Delete my account"}
      </button>
    </form>
  );
}
