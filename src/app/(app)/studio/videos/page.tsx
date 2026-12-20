import type { Metadata } from "next";
import Link from "next/link";
import { RefreshProcessing } from "@/components/studio/RefreshProcessing";
import { PageHeading } from "@/components/VideoCard";
import { requireAdmin } from "@/lib/auth";
import { loadLibrary } from "@/lib/library";
import { VideoTable } from "../VideoTable";

export const metadata: Metadata = { title: "Manage videos" };

const filters = [
  ["all", "All"],
  ["published", "Published"],
  ["draft", "Drafts"],
  ["processing", "Processing"],
] as const;

export default async function ManageVideos({ searchParams }: PageProps<"/studio/videos">) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().toLowerCase() : "";
  const status = typeof sp.status === "string" ? sp.status : "all";
  const user = await requireAdmin();
  const { videos } = await loadLibrary(user, { all: true });

  const shown = videos.filter(
    (v) =>
      (status === "all" ||
        (status === "processing" ? !v.ready : v.ready && v.status === status)) &&
      (!q || [v.title, v.description, v.categoryName].some((x) => x.toLowerCase().includes(q))),
  );

  return (
    <>
      <RefreshProcessing pending={videos.filter((v) => !v.ready).length} />
      <PageHeading
        title="Manage videos"
        text={`${videos.length} video${videos.length === 1 ? "" : "s"} in your library.`}
        action={<Link className="btn" href="/studio/videos/new">＋ Add video</Link>}
      />
      <div className="chipbar">
        {filters.map(([key, label]) => (
          <Link key={key} className={"chip" + (status === key ? " active" : "")} href={key === "all" ? "/studio/videos" : `/studio/videos?status=${key}`}>
            {label}
          </Link>
        ))}
      </div>
      <div className="panel">
        <VideoTable videos={shown} />
      </div>
    </>
  );
}
