import type { Metadata } from "next";
import Link from "next/link";
import { RefreshProcessing } from "@/components/studio/RefreshProcessing";
import { PageHeading } from "@/components/VideoCard";
import { requireAdmin } from "@/lib/auth";
import { repo } from "@/lib/data";
import { loadLibrary } from "@/lib/library";
import { VideoTable } from "./VideoTable";

export const metadata: Metadata = { title: "Studio" };

function Stat({ label, value, detail, symbol }: { label: string; value: number; detail: string; symbol: string }) {
  return (
    <div className="stat">
      <div className="stat-label">
        {label}
        <span aria-hidden="true">{symbol}</span>
      </div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  );
}

export default async function Overview() {
  const user = await requireAdmin();
  const [{ videos, categories }, watched] = await Promise.all([loadLibrary(user, { all: true }), repo.countWatchedVideos()]);
  const published = videos.filter((v) => v.status === "published" && v.ready).length;
  const processing = videos.filter((v) => !v.ready).length;
  const drafts = videos.filter((v) => v.status === "draft").length;
  const counts = categories.map((c) => ({ c, n: videos.filter((v) => v.category_id === c.id).length }));
  const max = Math.max(1, ...counts.map((x) => x.n));

  return (
    <>
      <RefreshProcessing pending={processing} />
      <PageHeading title={`Welcome, ${user.name.split(" ")[0]}`} text="Here's how your library is doing." />
      <div className="stats">
        <Stat label="Total videos" value={videos.length} detail={processing ? `${processing} still processing` : "In your library"} symbol="▦" />
        <Stat label="Published" value={published} detail="Visible to viewers" symbol="●" />
        <Stat label="Drafts" value={drafts} detail="Only admins can see these" symbol="◐" />
        <Stat label="Watched" value={watched} detail="Videos someone has started" symbol="▶" />
      </div>
      <div className="manage-grid">
        <div className="panel">
          <div className="panel-head">
            <h3>Recently added</h3>
            <Link className="link" href="/studio/videos">Manage all →</Link>
          </div>
          <VideoTable videos={videos.slice(0, 5)} compact />
        </div>
        <div className="panel">
          <div className="panel-head">
            <h3>By category</h3>
          </div>
          <div className="chart">
            {counts.length ? (
              counts.map(({ c, n }) => (
                <div key={c.id} className="chartrow">
                  <div className="chartrow-label">
                    <span>{c.name}</span>
                    <span>{n}</span>
                  </div>
                  <div className="track">
                    <i style={{ width: `${(100 * n) / max}%` }} />
                  </div>
                </div>
              ))
            ) : (
              <p className="muted">No categories yet.</p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
