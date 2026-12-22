import Link from "next/link";
import { ChipBar } from "@/components/ChipBar";
import { Hero } from "@/components/Hero";
import { VideoCard, VideoGrid } from "@/components/VideoCard";
import { ContinueWatching } from "./ContinueWatching";
import type { HomeProps } from "./types";

/** Dark and cinematic: a large featured carousel, then the collection. */
export function CinemaHome({ videos, shown, continuing, categories, active, libraryName }: HomeProps) {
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
  const fresh = videos.filter((v) => !slides.some((s) => s.id === v.id)).slice(0, 3);

  return (
    <>
      <Hero slides={slides} />
      <ContinueWatching videos={continuing} />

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
