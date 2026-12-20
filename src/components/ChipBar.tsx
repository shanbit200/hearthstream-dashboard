import Link from "next/link";
import type { Category } from "@/lib/types";

/** Category filter links. Keeps the search term, swaps the category. */
export function ChipBar({ base, categories, active, q }: { base: string; categories: Category[]; active: string | null; q?: string }) {
  const href = (id: string | null) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (id) p.set("category", id);
    const s = p.toString();
    return s ? `${base}?${s}` : base;
  };
  return (
    <div className="chipbar">
      <Link className={"chip" + (!active ? " active" : "")} href={href(null)} scroll={false}>
        All
      </Link>
      {categories.map((c) => (
        <Link key={c.id} className={"chip" + (active === c.id ? " active" : "")} href={href(c.id)} scroll={false}>
          {c.name}
        </Link>
      ))}
    </div>
  );
}
