import "server-only";
import { streamConfigured } from "./config";
import { repo } from "./data";
import { streamThumbnail } from "./stream";
import type { Category, User, Video } from "./types";

export type VideoCard = Video & {
  coverUrl: string | null;
  categoryName: string;
  favorite: boolean;
  /** Percent watched, 0–100. */
  progress: number;
  /** Seconds to resume from, 0 when finished or never started. */
  resumeAt: number;
  lastWatched: string | null;
};

export type Library = {
  videos: VideoCard[];
  categories: Category[];
  libraryName: string;
};

/** Loads everything a page needs about the library for this user. */
export async function loadLibrary(user: User, opts: { all?: boolean } = {}): Promise<Library> {
  const all = Boolean(opts.all && user.role === "admin");
  const [videos, categories, favorites, history, settings] = await Promise.all([
    repo.listVideos({ all }),
    repo.listCategories(),
    repo.listFavoriteIds(user.id),
    repo.listHistory(user.id),
    repo.getSettings(),
  ]);

  const covers = await repo.coverUrls(videos.flatMap((v) => (v.cover_path ? [v.cover_path] : [])));
  const names = new Map(categories.map((c) => [c.id, c.name]));
  const favs = new Set(favorites);
  const hist = new Map(history.map((h) => [h.video_id, h]));

  const cards = await Promise.all(
    videos.map(async (v): Promise<VideoCard> => {
      const h = hist.get(v.id);
      const progress = h && h.duration_seconds ? Math.min(100, (100 * h.position_seconds) / h.duration_seconds) : 0;
      let coverUrl = v.cover_path ? (covers[v.cover_path] ?? null) : null;
      if (!coverUrl && v.stream_uid && v.ready && streamConfigured) coverUrl = await streamThumbnail(v.stream_uid);
      return {
        ...v,
        coverUrl,
        categoryName: (v.category_id && names.get(v.category_id)) || "Uncategorised",
        favorite: favs.has(v.id),
        progress,
        resumeAt: h && progress < 97 ? h.position_seconds : 0,
        lastWatched: h?.updated_at ?? null,
      };
    }),
  );

  return { videos: cards, categories, libraryName: settings.library_name };
}
