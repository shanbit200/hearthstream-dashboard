import type { Metadata } from "next";
import { PageHeading, VideoGrid } from "@/components/VideoCard";
import { requireUser } from "@/lib/auth";
import { loadLibrary } from "@/lib/library";

export const metadata: Metadata = { title: "Watch history" };

export default async function History() {
  const user = await requireUser();
  const { videos } = await loadLibrary(user);
  const watched = videos
    .filter((v) => v.lastWatched)
    .sort((a, b) => (b.lastWatched ?? "").localeCompare(a.lastWatched ?? ""));
  return (
    <>
      <PageHeading title="Watch history" text="Everything you've started, most recent first." />
      <VideoGrid videos={watched} empty={{ title: "Nothing watched yet", text: "Videos you play will show up here." }} />
    </>
  );
}
