import Link from "next/link";
import { ChipBar } from "@/components/ChipBar";
import { FavButton } from "@/components/FavButton";
import { coverStyle } from "@/components/VideoCard";
import { formatDuration } from "@/lib/format";
import type { VideoCard } from "@/lib/library";
import { ContinueWatching } from "./ContinueWatching";
import type { HomeProps } from "./types";

const SYMBOLS = ["⌖", "◈", "◎", "◇", "▥"];

function Tile({ v }: { v: VideoCard }) {
  return (
    <article className="gallery-tile">
      <div className="gallery-image" style={coverStyle(v.coverUrl)} />
      <Link className="gallery-open" href={`/watch/${v.id}`} aria-label={`Play ${v.title}`}>
        <span aria-hidden="true">▶</span>
      </Link>
      <FavButton id={v.id} on={v.favorite} title={v.title} variant="tile" />
      <div className="gallery-content">
        <small>{v.categoryName}</small>
        <strong>{v.title}</strong>
      </div>
      {v.duration_seconds ? <span className="duration">{formatDuration(v.duration_seconds)}</span> : null}
    </article>
  );
}

/** Visual discovery: a wall of covers in mixed sizes, then the collections. */
export function GalleryHome({ videos, shown, continuing, categories, active }: HomeProps) {
  return (
    <>
      <div className="concept-page-heading">
        <div>
          <h1>Explore your world.</h1>
          <p>A visual collection of places, experiences and personal moments.</p>
        </div>
        <span className="count">{videos.length} film{videos.length === 1 ? "" : "s"}</span>
      </div>
      <ChipBar base="/" categories={categories} active={active} />
      {shown.length ? (
        <div className="gallery-grid">
          {shown.map((v) => <Tile key={v.id} v={v} />)}
        </div>
      ) : (
        <div className="empty"><b>No videos</b>Select a different collection.</div>
      )}

      {categories.length > 0 && (
        <section className="section">
          <div className="section-top">
            <h2>Collections</h2>
            <Link className="link" href="/categories">View all →</Link>
          </div>
          <div className="gallery-collections">
            {categories.map((c, i) => {
              const n = videos.filter((v) => v.category_id === c.id).length;
              return (
                <Link key={c.id} className="gallery-collection" href={`/videos?category=${c.id}`}>
                  <span aria-hidden="true">{SYMBOLS[i % SYMBOLS.length]}</span>
                  <div>
                    <b>{c.name}</b>
                    <br />
                    <small>{n} video{n === 1 ? "" : "s"}</small>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
      <ContinueWatching videos={continuing} />
    </>
  );
}
