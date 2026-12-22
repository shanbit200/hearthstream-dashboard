import Link from "next/link";
import { ChipBar } from "@/components/ChipBar";
import { FavButton } from "@/components/FavButton";
import { coverStyle, VideoGrid } from "@/components/VideoCard";
import { formatDuration } from "@/lib/format";
import { ContinueWatching } from "./ContinueWatching";
import { pickFeatured, type HomeProps } from "./types";

/** Comfort viewing: one big screen with an "up next" queue beside it. */
export function TheatreHome({ videos, shown, continuing, categories, active, show }: HomeProps & { show: string | null }) {
  const selected = videos.find((v) => v.id === show);
  const f = selected ?? pickFeatured(videos);
  const next = videos.filter((v) => v.id !== f.id).slice(0, 4);
  const queueHref = (id: string) => `/?${new URLSearchParams({ show: id, ...(active ? { category: active } : {}) })}`;

  return (
    <>
      <div className="theatre-heading">
        <div>
          <h1>Let&apos;s watch.</h1>
          <p>Enjoy a little time with your favorite films.</p>
        </div>
        <Link className="btn ghost sm" href="/videos">Browse library →</Link>
      </div>
      <div className="theatre-layout">
        <section className="theatre-feature">
          <Link className="theatre-screen" style={coverStyle(f.coverUrl)} href={`/watch/${f.id}`} aria-label={`Play ${f.title}`}>
            <span className="theatre-big-play" aria-hidden="true">▶</span>
            {f.duration_seconds ? <span className="duration">{formatDuration(f.duration_seconds)}</span> : null}
          </Link>
          <div className="theatre-detail">
            <div>
              <span className="eyebrow">Now showing</span>
              <h1>{f.title}</h1>
              {f.description && <p>{f.description}</p>}
            </div>
            <div className="hero-actions">
              <FavButton key={f.id} id={f.id} on={f.favorite} title={f.title} variant="button" />
            </div>
          </div>
        </section>
        <aside className="theatre-queue">
          <h3>Up next</h3>
          {next.length ? (
            next.map((v) => (
              <Link key={v.id} className="queue-item" href={queueHref(v.id)} scroll={false}>
                <span className="queue-art" style={coverStyle(v.coverUrl)} />
                <span>
                  <b>{v.title}</b>
                  <small>{formatDuration(v.duration_seconds) || v.categoryName}</small>
                </span>
              </Link>
            ))
          ) : (
            <small>No more videos yet.</small>
          )}
          <Link className="link" href="/videos">View all videos →</Link>
        </aside>
      </div>

      <section className="section theatre-shelf">
        <div className="section-top">
          <div className="section-title">
            <h2>Your library</h2>
            <p>Choose your next watch.</p>
          </div>
        </div>
        <ChipBar base="/" categories={categories} active={active} show={selected?.id} />
        <VideoGrid videos={shown} />
      </section>
      <ContinueWatching videos={continuing} />
    </>
  );
}
