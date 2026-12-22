import "server-only";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Category, HistoryEntry, Settings, Video, VideoInput } from "../types";
import type { Repo } from "./repo";

/**
 * Development-only store: a JSON file in .data/ plus uploaded files beside it.
 * Not for production: it has no concurrency control beyond one process.
 */
export const DATA_DIR = path.join(process.cwd(), ".data");
const DB_FILE = path.join(DATA_DIR, "db.json");
export const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
export const COVER_DIR = path.join(DATA_DIR, "covers");

type DB = {
  categories: Category[];
  videos: Video[];
  favorites: { user_id: string; video_id: string }[];
  history: (HistoryEntry & { user_id: string })[];
  settings: Settings;
};

const samples: [string, string, string][] = [
  ["Beyond the Clouds", "Travel", "A quiet cinematic escape into the Himalayan landscape, where mountain roads wind between clouds and sunlit peaks."],
  ["Kolkata After the Rain", "City life", "Yellow taxis, heritage streets and the glow of a city after a monsoon shower."],
  ["A Morning in Darjeeling", "Travel", "Mist drifts across the tea gardens as the hills slowly wake up."],
  ["The Long Way Home", "Personal", "A little film celebrating the rhythm of slow train journeys and passing landscapes."],
  ["Where the Ocean Meets the Sky", "Nature", "Golden light, restless waves and a moment to pause by the coast."],
  ["Stories Carved in Stone", "Heritage", "A glimpse of quiet temple corridors, beautifully carved columns and centuries of history."],
];

function seed(): DB {
  const categories = ["Travel", "City life", "Personal", "Nature", "Heritage"].map((name) => ({
    id: randomUUID(),
    name,
  }));
  const now = Date.now();
  const videos: Video[] = samples.map(([title, cat, description], i) => ({
    id: randomUUID(),
    title,
    description,
    category_id: categories.find((c) => c.name === cat)!.id,
    status: "published",
    featured: i === 0,
    source: "url",
    stream_uid: null,
    source_url: `/samples/clip-${i}.webm`,
    local_file: null,
    cover_path: `/samples/cover-${i}.jpg`,
    duration_seconds: 8,
    ready: true,
    created_at: new Date(now - i * 2 * 86400000).toISOString(),
  }));
  return { categories, videos, favorites: [], history: [], settings: { library_name: "My video library" } };
}

let queue: Promise<unknown> = Promise.resolve();
let seeding: Promise<DB> | null = null;

async function load(): Promise<DB> {
  try {
    return JSON.parse(await readFile(DB_FILE, "utf8")) as DB;
  } catch {
    // Several parallel reads can find the file missing; seed it only once.
    seeding ??= (async () => {
      const db = seed();
      await save(db);
      return db;
    })();
    return structuredClone(await seeding);
  }
}

async function save(db: DB) {
  await mkdir(DATA_DIR, { recursive: true });
  const tmp = DB_FILE + "." + randomUUID() + ".tmp";
  await writeFile(tmp, JSON.stringify(db, null, 2));
  await rename(tmp, DB_FILE);
}

/** Serializes read-modify-write cycles so concurrent requests don't clobber each other. */
function mutate<T>(fn: (db: DB) => T | Promise<T>): Promise<T> {
  const run = queue.then(async () => {
    const db = await load();
    const result = await fn(db);
    await save(db);
    return result;
  });
  queue = run.catch(() => undefined);
  return run;
}

async function read(): Promise<DB> {
  await queue;
  return load();
}

const visible = (v: Video) => v.status === "published" && v.ready;
const byNewest = (a: Video, b: Video) => b.created_at.localeCompare(a.created_at);

export const localRepo: Repo = {
  async listCategories() {
    return (await read()).categories.sort((a, b) => a.name.localeCompare(b.name));
  },
  async createCategory(name) {
    await mutate((db) => {
      if (db.categories.some((c) => c.name.toLowerCase() === name.toLowerCase()))
        throw new Error("That category already exists.");
      db.categories.push({ id: randomUUID(), name });
    });
  },
  async renameCategory(id, name) {
    await mutate((db) => {
      if (db.categories.some((c) => c.id !== id && c.name.toLowerCase() === name.toLowerCase()))
        throw new Error("That category already exists.");
      const c = db.categories.find((x) => x.id === id);
      if (c) c.name = name;
    });
  },
  async deleteCategory(id) {
    await mutate((db) => {
      db.categories = db.categories.filter((c) => c.id !== id);
      db.videos.forEach((v) => {
        if (v.category_id === id) v.category_id = null;
      });
    });
  },

  async listVideos({ all }) {
    const { videos } = await read();
    return videos.filter((v) => all || visible(v)).sort(byNewest);
  },
  async getVideo(id, { all }) {
    const v = (await read()).videos.find((x) => x.id === id);
    return v && (all || visible(v)) ? v : null;
  },
  async createVideo(input: VideoInput) {
    return mutate((db) => {
      const v: Video = { ...input, id: randomUUID(), created_at: new Date().toISOString() };
      db.videos.push(v);
      return v;
    });
  },
  async updateVideo(id, patch) {
    await mutate((db) => {
      const v = db.videos.find((x) => x.id === id);
      if (v) Object.assign(v, patch);
    });
  },
  async deleteVideo(id) {
    await mutate((db) => {
      db.videos = db.videos.filter((v) => v.id !== id);
      db.favorites = db.favorites.filter((f) => f.video_id !== id);
      db.history = db.history.filter((h) => h.video_id !== id);
    });
  },

  async listFavoriteIds(userId) {
    return (await read()).favorites.filter((f) => f.user_id === userId).map((f) => f.video_id);
  },
  async setFavorite(userId, videoId, on) {
    await mutate((db) => {
      db.favorites = db.favorites.filter((f) => !(f.user_id === userId && f.video_id === videoId));
      if (on) db.favorites.push({ user_id: userId, video_id: videoId });
    });
  },

  async listHistory(userId) {
    return (await read()).history
      .filter((h) => h.user_id === userId)
      .map((h) => ({ video_id: h.video_id, position_seconds: h.position_seconds, duration_seconds: h.duration_seconds, updated_at: h.updated_at }))
      .sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  },
  async saveProgress(userId, videoId, position, duration) {
    await mutate((db) => {
      db.history = db.history.filter((h) => !(h.user_id === userId && h.video_id === videoId));
      db.history.push({
        user_id: userId,
        video_id: videoId,
        position_seconds: position,
        duration_seconds: duration,
        updated_at: new Date().toISOString(),
      });
    });
  },
  async countWatchedVideos() {
    return new Set((await read()).history.map((h) => h.video_id)).size;
  },

  async deleteAccount(userId) {
    await mutate((db) => {
      db.favorites = db.favorites.filter((f) => f.user_id !== userId);
      db.history = db.history.filter((h) => h.user_id !== userId);
    });
  },

  async getSettings() {
    return (await read()).settings;
  },
  async updateSettings(settings) {
    await mutate((db) => {
      db.settings = settings;
    });
  },

  async coverUrls(paths) {
    const out: Record<string, string> = {};
    for (const p of paths) {
      out[p] = p.startsWith("/") ? p : `/api/media/covers/${encodeURIComponent(p)}`;
    }
    return out;
  },
  async uploadCover(file) {
    await mkdir(COVER_DIR, { recursive: true });
    const ext = (file.name.split(".").pop() || "jpg").replace(/[^a-z0-9]/gi, "").slice(0, 5);
    const name = `${randomUUID()}.${ext}`;
    await writeFile(path.join(COVER_DIR, name), Buffer.from(await file.arrayBuffer()));
    return name;
  },
  async deleteCover(p) {
    if (p.startsWith("/")) return;
    await unlink(path.join(COVER_DIR, path.basename(p))).catch(() => undefined);
  },
};
