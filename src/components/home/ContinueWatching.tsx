import Link from "next/link";
import { VideoGrid } from "@/components/VideoCard";
import type { VideoCard } from "@/lib/library";

export function ContinueWatching({ videos }: { videos: VideoCard[] }) {
  if (!videos.length) return null;
  return (
    <section className="section">
      <div className="section-top">
        <div className="section-title">
          <h2>Continue watching</h2>
          <p>Pick up where you left off</p>
        </div>
        <Link className="link" href="/history">View history →</Link>
      </div>
      <VideoGrid videos={videos} />
    </section>
  );
}
