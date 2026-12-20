import type { Metadata } from "next";
import Link from "next/link";
import { PageHeading } from "@/components/VideoCard";
import { requireUser } from "@/lib/auth";
import { loadLibrary } from "@/lib/library";

export const metadata: Metadata = { title: "Categories" };

export default async function Categories() {
  const user = await requireUser();
  const { videos, categories } = await loadLibrary(user);
  return (
    <>
      <PageHeading title="Categories" text="Browse your videos by collection." />
      {categories.length ? (
        <div className="categories">
          {categories.map((c) => {
            const n = videos.filter((v) => v.category_id === c.id).length;
            return (
              <Link key={c.id} className="category" href={`/videos?category=${c.id}`}>
                <div className="category-row">
                  <span className="category-symbol" aria-hidden="true">▤</span>
                  <span className="muted">{n} video{n === 1 ? "" : "s"}</span>
                </div>
                <span className="category-name">{c.name}</span>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="empty"><b>No categories yet</b>An admin can add them in Studio.</div>
      )}
    </>
  );
}
