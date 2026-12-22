import type { Category, HistoryEntry, Settings, Video, VideoInput } from "../types";

/** Everything the app stores. Two implementations: Supabase and local files. */
export interface Repo {
  listCategories(): Promise<Category[]>;
  createCategory(name: string): Promise<void>;
  renameCategory(id: string, name: string): Promise<void>;
  deleteCategory(id: string): Promise<void>;

  /** Viewers get published, ready videos only. Admins get everything. */
  listVideos(opts: { all: boolean }): Promise<Video[]>;
  getVideo(id: string, opts: { all: boolean }): Promise<Video | null>;
  createVideo(input: VideoInput): Promise<Video>;
  updateVideo(id: string, patch: Partial<VideoInput>): Promise<void>;
  deleteVideo(id: string): Promise<void>;

  listFavoriteIds(userId: string): Promise<string[]>;
  setFavorite(userId: string, videoId: string, on: boolean): Promise<void>;

  listHistory(userId: string): Promise<HistoryEntry[]>;
  saveProgress(userId: string, videoId: string, position: number, duration: number): Promise<void>;
  /** Number of distinct videos anyone has started watching (admin only). */
  countWatchedVideos(): Promise<number>;

  /** Permanently removes this user's account, favorites and history. */
  deleteAccount(userId: string): Promise<void>;

  getSettings(): Promise<Settings>;
  updateSettings(settings: Settings): Promise<void>;

  /** Turns stored cover paths into URLs the browser can load. */
  coverUrls(paths: string[]): Promise<Record<string, string>>;
  uploadCover(file: File): Promise<string>;
  deleteCover(path: string): Promise<void>;
}
