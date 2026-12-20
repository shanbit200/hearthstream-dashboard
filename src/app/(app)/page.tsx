import Link from "next/link";
import { ChipBar } from "@/components/ChipBar";
import { Hero } from "@/components/Hero";
import { VideoCard, VideoGrid } from "@/components/VideoCard";
import { requireUser } from "@/lib/auth";
import { loadLibrary } from "@/lib/library";

export default async function Home({ searchParams }: PageProps<"/">) {
  const { category } = await searchParams;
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

  const featured = videos.filter((v) => v.featured);
  const slides = (featured.length ? featured : videos.slice(0, 3)).map((v) => ({
    id: v.id,
    title: v.title,
    description: v.description,
    categoryName: v.categoryName,
    duration: v.duration_seconds,
    coverUrl: v.coverUrl,
    favorite: v.favorite,
  }));
  const continuing = videos
    .filter((v) => v.resumeAt > 0)
    .sort((a, b) => (b.lastWatched ?? "").localeCompare(a.lastWatched ?? ""))
    .slice(0, 4);
  const fresh = videos.filter((v) => !slides.some((s) => s.id === v.id)).slice(0, 3);
  const shown = active ? videos.filter((v) => v.category_id === active) : videos;

  return (
    <>
      <Hero slides={slides} />

      {continuing.length > 0 && (
        <section className="section">
          <div className="section-top">
            <div className="section-title">
              <h2>Continue watching</h2>
              <p>Pick up where you left off</p>
            </div>
            <Link className="link" href="/history">View history →</Link>
          </div>
          <VideoGrid videos={continuing} />
        </section>
      )}

      {fresh.length > 0 && !active && (
        <section className="section">
          <div className="section-top">
            <div className="section-title">
              <h2>Fresh from your vault</h2>
              <p>Recently added films</p>
            </div>
            <Link className="link" href="/videos">View all →</Link>
          </div>
          <div className="cinema-band">
            {fresh.map((v) => (
              <VideoCard key={v.id} v={v} />
            ))}
          </div>
        </section>
      )}

      <section className="section">
        <div className="section-top">
          <div className="section-title">
            <h2>{libraryName}</h2>
            <p>{videos.length} video{videos.length === 1 ? "" : "s"} in your library</p>
          </div>
        </div>
        <ChipBar base="/" categories={categories} active={active} />
        <VideoGrid videos={shown} />
      </section>
    </>
  );
}
