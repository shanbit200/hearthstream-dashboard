import { RowActions } from "@/components/studio/RowActions";
import { formatDate } from "@/lib/format";
import type { VideoCard } from "@/lib/library";

const sourceLabel = { stream: "Uploaded", local: "Uploaded (local)", url: "Link" } as const;

export function VideoTable({ videos, compact = false }: { videos: VideoCard[]; compact?: boolean }) {
  return (
    <div className="table-wrap">
      <table className="tbl">
        <thead>
          <tr>
            <th>Video</th>
            <th>Category</th>
            <th>Status</th>
            {!compact && <th>Added</th>}
            {!compact && <th>Source</th>}
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {videos.length ? (
            videos.map((v) => (
              <tr key={v.id}>
                <td>
                  <div className="video-cell">
                    <span className="tiny-thumb" style={v.coverUrl ? { backgroundImage: `url("${v.coverUrl}")` } : undefined} />
                    <div>
                      <b>{v.title}</b>
                      {v.featured && <small>★ Featured</small>}
                    </div>
                  </div>
                </td>
                <td>{v.categoryName}</td>
                <td>
                  {!v.ready ? (
                    <span className="status processing">Processing</span>
                  ) : (
                    <span className={"status" + (v.status === "draft" ? " draft" : "")}>{v.status === "draft" ? "Draft" : "Published"}</span>
                  )}
                </td>
                {!compact && <td>{formatDate(v.created_at)}</td>}
                {!compact && <td>{sourceLabel[v.source]}</td>}
                <td>
                  <RowActions id={v.id} title={v.title} published={v.status === "published"} />
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={compact ? 4 : 6} style={{ textAlign: "center", padding: 30 }}>
                No videos match.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
