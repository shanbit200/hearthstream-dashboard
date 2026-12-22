import type { VideoCard } from "@/lib/library";
import type { Category } from "@/lib/types";

/** What every theme's home page receives. */
export type HomeProps = {
  /** Everything the viewer can watch, newest first. Never empty. */
  videos: VideoCard[];
  /** The same list after the category filter. */
  shown: VideoCard[];
  /** Started but not finished, most recent first. */
  continuing: VideoCard[];
  categories: Category[];
  active: string | null;
  libraryName: string;
};

export function pickFeatured(videos: VideoCard[]): VideoCard {
  return videos.find((v) => v.featured) ?? videos[0];
}
