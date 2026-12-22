import Link from "next/link";
import { CinemaHome } from "@/components/home/CinemaHome";
import { GalleryHome } from "@/components/home/GalleryHome";
import { JournalHome } from "@/components/home/JournalHome";
import { TheatreHome } from "@/components/home/TheatreHome";
import type { HomeProps } from "@/components/home/types";
import { requireUser } from "@/lib/auth";
import { loadLibrary } from "@/lib/library";
import { getTheme } from "@/lib/theme-server";

export default async function Home({ searchParams }: PageProps<"/">) {
  const { category, show } = await searchParams;
  const active = typeof category === "string" ? category : null;
  const user = await requireUser();
  const { videos, categories, libraryName } = await loadLibrary(user);

  if (!videos.length) {
    return (
      <div className="empty">
        <b>Your library is ready</b>
        {user.role === "admin" ? (
          <>
            Add your first video in <Link className="auth-link" href="/studio/videos/new">HearthStream Studio</Link>.
          </>
        ) : (
          "No videos have been published yet."
        )}
      </div>
    );
  }

  const props: HomeProps = {
    videos,
    shown: active ? videos.filter((v) => v.category_id === active) : videos,
    continuing: videos
      .filter((v) => v.resumeAt > 0)
      .sort((a, b) => (b.lastWatched ?? "").localeCompare(a.lastWatched ?? ""))
      .slice(0, 4),
    categories,
    active,
    libraryName,
  };

  switch (await getTheme()) {
    case "journal":
      return <JournalHome {...props} />;
    case "gallery":
      return <GalleryHome {...props} />;
    case "theatre":
      return <TheatreHome {...props} show={typeof show === "string" ? show : null} />;
    default:
      return <CinemaHome {...props} />;
  }
}
