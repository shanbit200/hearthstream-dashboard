import Link from "next/link";
import { ChipBar } from "@/components/ChipBar";
import { FavButton } from "@/components/FavButton";
import { coverStyle } from "@/components/VideoCard";
import { dateParts, formatDuration } from "@/lib/format";
import type { VideoCard } from "@/lib/library";
import { ContinueWatching } from "./ContinueWatching";
import { pickFeatured, type HomeProps } from "./types";

function Story({ v }: { v: VideoCard }) {
  const { day, month } = dateParts(v.created_at);
  return (
    <article className="timeline-row">
      <div className="timeline-date">
        <strong>{day}</strong>
        {month}
      </div>
      <Link className="thumb" style={coverStyle(v.coverUrl)} href={`/watch/${v.id}`} aria-label={`Play ${v.title}`}>
        <span className="play" aria-hidden="true">▶</span>
        {v.duration_seconds ? <span className="duration">{formatDuration(v.duration_seconds)}</span> : null}
      </Link>
      <div>
        <Link className="card-name" href={`/watch/${v.id}`}>{v.title}</Link>
        {v.description && <p className="story-summary">{v.description}</p>}
        <div className="card-detail">{v.categoryName}</div>
      </div>
      <FavButton id={v.id} on={v.favorite} title={v.title} />
    </article>
  );
}

/** Warm and editorial: a featured story, then a dated timeline. */
export function JournalHome({ videos, shown, continuing, categories, active }: HomeProps) {
  const f = pickFeatured(videos);
  return (
    <>
      <section className="journal-feature">
        <div className="journal-copy">
          <div className="eyebrow">The featured story</div>
          <h1>{f.title}</h1>
          <div className="jmeta">
            {f.categoryName}
            {f.duration_seconds ? ` · ${formatDuration(f.duration_seconds)}` : ""}
          </div>
          {f.description && <p>{f.description}</p>}
          <div className="hero-actions">
            <Link className="btn" href={`/watch/${f.id}`}>▶ Play video</Link>
            <FavButton id={f.id} on={f.favorite} title={f.title} variant="button" />
          </div>
        </div>
        <Link className="journal-photo" style={coverStyle(f.coverUrl)} href={`/watch/${f.id}`} aria-label={`Play ${f.title}`}>
          {f.duration_seconds ? <span className="duration">{formatDuration(f.duration_seconds)}</span> : null}
        </Link>
      </section>

      <section className="section">
        <div className="section-top">
          <div className="section-title">
            <div className="journal-divider">Video journal</div>
            <h2>Recent stories</h2>
            <p>Browse the moments you have captured.</p>
          </div>
          <Link className="link" href="/videos">All stories →</Link>
        </div>
        <div className="journal-layout">
          <div>
            <ChipBar base="/" categories={categories} active={active} />
            <div className="timeline">
              {shown.length ? (
                shown.map((v) => <Story key={v.id} v={v} />)
              ) : (
                <div className="empty"><b>No stories</b>Select a different collection.</div>
              )}
            </div>
          </div>
          <aside className="journal-sidebar">
            <h3>Collections</h3>
            {categories.map((c) => {
              const n = videos.filter((v) => v.category_id === c.id).length;
              return (
                <Link key={c.id} className="journal-category" href={`/?category=${c.id}`} scroll={false}>
                  <span>{c.name}</span>
                  <span>{n} video{n === 1 ? "" : "s"}</span>
                </Link>
              );
            })}
          </aside>
        </div>
      </section>
      <ContinueWatching videos={continuing} />
    </>
  );
}
