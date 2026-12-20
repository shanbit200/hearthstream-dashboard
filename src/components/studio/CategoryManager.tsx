"use client";

import { useActionState, useTransition } from "react";
import { createCategory, deleteCategory, renameCategory, type FormState } from "@/app/actions/studio";
import type { Category } from "@/lib/types";

function CategoryCard({ c, count }: { c: Category; count: number }) {
  const [state, action, saving] = useActionState<FormState, FormData>(renameCategory.bind(null, c.id), {});
  const [deleting, start] = useTransition();
  return (
    <div className="category">
      <div className="category-row">
        <span className="category-symbol" aria-hidden="true">▤</span>
        <span className="muted">{count} video{count === 1 ? "" : "s"}</span>
      </div>
      <form className="category-actions" action={action}>
        <input name="name" defaultValue={c.name} maxLength={40} aria-label={`Rename ${c.name}`} required />
        <button className="btn secondary sm" disabled={saving}>Save</button>
        <button
          type="button"
          className="btn danger sm"
          disabled={deleting}
          onClick={() => {
            const msg = count ? `Remove “${c.name}”? Its ${count} video${count === 1 ? "" : "s"} will become uncategorised.` : `Remove “${c.name}”?`;
            if (confirm(msg)) start(() => deleteCategory(c.id));
          }}
        >
          Remove
        </button>
      </form>
      {state.error && <p className="form-error">{state.error}</p>}
    </div>
  );
}

export function CategoryManager({ categories, counts }: { categories: Category[]; counts: Record<string, number> }) {
  const [state, action, pending] = useActionState<FormState, FormData>(createCategory, {});
  return (
    <>
      <form className="form-panel" action={action} style={{ marginBottom: 20 }}>
        <label className="field">
          New category
          <div className="category-actions">
            <input name="name" required maxLength={40} placeholder="e.g. Family" />
            <button className="btn" disabled={pending}>＋ Add category</button>
          </div>
        </label>
        <p className="form-error" role="alert">{state.error}</p>
      </form>
      {categories.length ? (
        <div className="categories">
          {categories.map((c) => (
            <CategoryCard key={c.id + c.name} c={c} count={counts[c.id] ?? 0} />
          ))}
        </div>
      ) : (
        <div className="empty"><b>No categories yet</b>Add one above to organise your videos.</div>
      )}
    </>
  );
}
