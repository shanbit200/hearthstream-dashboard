"use client";

import { useActionState } from "react";
import { saveSettings, type FormState } from "@/app/actions/studio";

export function SettingsForm({ name }: { name: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveSettings, {});
  return (
    <form className="form-panel" action={action}>
      <label className="field">
        Library name
        <input name="library_name" required maxLength={60} defaultValue={name} />
        <small>Shown on the home page above your videos.</small>
      </label>
      <p className="form-error" role="alert">{state.error}</p>
      {state.message && <p className="muted" role="status" style={{ marginTop: 12 }}>{state.message}</p>}
      <div className="form-footer">
        <button className="btn" disabled={pending}>{pending ? "Saving…" : "Save settings"}</button>
      </div>
    </form>
  );
}
