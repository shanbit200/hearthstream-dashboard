import type { Metadata } from "next";
import { PageHeading, VideoGrid } from "@/components/VideoCard";
import { requireUser } from "@/lib/auth";
import { loadLibrary } from "@/lib/library";

export const metadata: Metadata = { title: "My favorites" };

export default async function Favorites() {
  const user = await requireUser();
  const { videos } = await loadLibrary(user);
  const favs = videos.filter((v) => v.favorite);
  return (
    <>
      <PageHeading title="My favorites" text="Videos you've saved to watch again." />
      <VideoGrid videos={favs} empty={{ title: "No favorites yet", text: "Tap ♡ on any video to save it here." }} />
    </>
  );
}
