import type { Metadata } from "next";
import { ChipBar } from "@/components/ChipBar";
import { PageHeading, VideoGrid } from "@/components/VideoCard";
import { requireUser } from "@/lib/auth";
import { loadLibrary } from "@/lib/library";

export const metadata: Metadata = { title: "All videos" };

export default async function Videos({ searchParams }: PageProps<"/videos">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim() : "";
  const active = typeof sp.category === "string" ? sp.category : null;
  const user = await requireUser();
  const { videos, categories } = await loadLibrary(user);

  const term = q.toLowerCase();
  const shown = videos.filter(
    (v) =>
      (!active || v.category_id === active) &&
      (!term || [v.title, v.description, v.categoryName].some((x) => x.toLowerCase().includes(term))),
  );

  return (
    <>
      <PageHeading
        title={q ? "Search results" : "All videos"}
        text={q ? `${shown.length} matching video${shown.length === 1 ? "" : "s"} for “${q}”` : "Every film in your library."}
      />
      <ChipBar base="/videos" categories={categories} active={active} q={q} />
      <VideoGrid videos={shown} />
    </>
  );
}
