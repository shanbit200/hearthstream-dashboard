export type Role = "viewer" | "admin";

export type User = {
  id: string;
  email: string;
  name: string;
  role: Role;
};

export type VideoStatus = "draft" | "published";
export type VideoSource = "stream" | "url" | "local";

export type Category = {
  id: string;
  name: string;
};

export type Video = {
  id: string;
  title: string;
  description: string;
  category_id: string | null;
  status: VideoStatus;
  featured: boolean;
  source: VideoSource;
  stream_uid: string | null;
  source_url: string | null;
  local_file: string | null;
  cover_path: string | null;
  duration_seconds: number | null;
  ready: boolean;
  created_at: string;
};

export type VideoInput = Omit<Video, "id" | "created_at">;

export type HistoryEntry = {
  video_id: string;
  position_seconds: number;
  duration_seconds: number;
  updated_at: string;
};

export type Settings = {
  library_name: string;
};
