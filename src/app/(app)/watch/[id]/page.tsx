import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FavButton } from "@/components/FavButton";
import { Player } from "@/components/Player";
import { VideoCard } from "@/components/VideoCard";
import { getCurrentUser, requireUser } from "@/lib/auth";
import { repo } from "@/lib/data";
import { formatDate, formatDuration } from "@/lib/format";
import { loadLibrary } from "@/lib/library";
import { playbackSource } from "@/lib/stream";

export async function generateMetadata({ params }: PageProps<"/watch/[id]">): Promise<Metadata> {
  const { id } = await params;
  const user = await getCurrentUser();
  const v = user ? await repo.getVideo(id, { all: user.role === "admin" }) : null;
  return { title: v?.title ?? "Now playing" };
}

export default async function Watch({ params }: PageProps<"/watch/[id]">) {
  const { id } = await params;
  const user = await requireUser();
  const { videos } = await loadLibrary(user, { all: user.role === "admin" });
  const v = videos.find((x) => x.id === id);
  if (!v) notFound();
  const src = v.ready ? await playbackSource(v) : null;
  const more = videos.filter((x) => x.id !== v.id && x.status === "published" && x.ready && x.category_id === v.category_id).slice(0, 4);

  return (
    <div className="watch">
      {src ? (
        <Player id={v.id} src={src} poster={v.coverUrl} startAt={v.resumeAt} />
      ) : (
        <div className="empty">
          <b>Still processing</b>This video will be ready to watch shortly.
        </div>
      )}
      <div className="watch-details">
        <div>
          <div className="eyebrow">{v.categoryName}</div>
          <h1>{v.title}</h1>
          <div className="card-detail">
            {formatDate(v.created_at)}
            {v.duration_seconds ? <span>· {formatDuration(v.duration_seconds)}</span> : null}
            {v.status === "draft" && <span className="status draft">Draft</span>}
          </div>
          {v.description && <p style={{ marginTop: 12 }}>{v.description}</p>}
        </div>
        <div className="toolbar">
          <FavButton id={v.id} on={v.favorite} title={v.title} variant="button" />
          {user.role === "admin" && (
            <Link className="btn ghost" href={`/studio/videos/${v.id}`}>
              Edit
            </Link>
          )}
        </div>
      </div>
      {more.length > 0 && (
        <section className="section">
          <div className="section-top">
            <div className="section-title">
              <h2>More in {v.categoryName}</h2>
            </div>
          </div>
          <div className="cinema-band">
            {more.slice(0, 3).map((x) => (
              <VideoCard key={x.id} v={x} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
