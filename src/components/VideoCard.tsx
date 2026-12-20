import Link from "next/link";
import { formatDuration } from "@/lib/format";
import type { VideoCard as Card } from "@/lib/library";
import { FavButton } from "./FavButton";

export function coverStyle(url: string | null) {
  return url ? { backgroundImage: `url("${url.replace(/"/g, "%22")}")` } : undefined;
}

export function VideoCard({ v }: { v: Card }) {
  return (
    <article className="vcard">
      <Link className={"thumb" + (v.coverUrl ? "" : " thumb-fallback")} style={coverStyle(v.coverUrl)} href={`/watch/${v.id}`} aria-label={`Play ${v.title}`}>
        {!v.coverUrl && <span aria-hidden="true">▶</span>}
        <span className="play" aria-hidden="true">▶</span>
        {v.duration_seconds ? <span className="duration">{formatDuration(v.duration_seconds)}</span> : null}
        {v.progress > 0 && (
          <span className="progress">
            <i style={{ width: `${v.progress}%` }} />
          </span>
        )}
      </Link>
      <div className="card-info">
        <div>
          <Link className="card-name" href={`/watch/${v.id}`}>
            {v.title}
          </Link>
          <div className="card-detail">{v.categoryName}</div>
        </div>
        <FavButton id={v.id} on={v.favorite} title={v.title} />
      </div>
    </article>
  );
}

export function VideoGrid({ videos, empty }: { videos: Card[]; empty?: { title: string; text: string } }) {
  return (
    <div className="grid">
      {videos.length ? (
        videos.map((v) => <VideoCard key={v.id} v={v} />)
      ) : (
        <div className="empty">
          <b>{empty?.title ?? "No videos found"}</b>
          {empty?.text ?? "Try a different filter."}
        </div>
      )}
    </div>
  );
}

export function PageHeading({ title, text, action }: { title: string; text?: string; action?: React.ReactNode }) {
  return (
    <div className="pageheading">
      <div>
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
      {action}
    </div>
  );
}
