import "server-only";
import { randomUUID } from "node:crypto";
import { createSupabaseServerClient } from "../supabase/server";
import type { Video } from "../types";
import type { Repo } from "./repo";

/**
 * Supabase-backed store. Every query runs as the signed-in user, so the row
 * level security policies in supabase/schema.sql decide what is allowed.
 */
const db = createSupabaseServerClient;

function check<T>(res: { data: T; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}

/** Like check, for queries that return a list. */
function rows<T>(res: { data: T[] | null; error: { message: string } | null }): T[] {
  return check(res) ?? [];
}

export const supabaseRepo: Repo = {
  async listCategories() {
    const s = await db();
    return rows(await s.from("categories").select("id,name").order("name"));
  },
  async createCategory(name) {
    const s = await db();
    const res = await s.from("categories").insert({ name });
    if (res.error?.code === "23505") throw new Error("That category already exists.");
    check(res);
  },
  async renameCategory(id, name) {
    const s = await db();
    const res = await s.from("categories").update({ name }).eq("id", id);
    if (res.error?.code === "23505") throw new Error("That category already exists.");
    check(res);
  },
  async deleteCategory(id) {
    const s = await db();
    check(await s.from("categories").delete().eq("id", id));
  },

  async listVideos({ all }) {
    const s = await db();
    let q = s.from("videos").select("*").order("created_at", { ascending: false });
    if (!all) q = q.eq("status", "published").eq("ready", true);
    return rows(await q) as Video[];
  },
  async getVideo(id, { all }) {
    const s = await db();
    let q = s.from("videos").select("*").eq("id", id);
    if (!all) q = q.eq("status", "published").eq("ready", true);
    return (check(await q.maybeSingle()) as Video | null) ?? null;
  },
  async createVideo(input) {
    const s = await db();
    return check(await s.from("videos").insert(input).select("*").single()) as Video;
  },
  async updateVideo(id, patch) {
    const s = await db();
    check(await s.from("videos").update(patch).eq("id", id));
  },
  async deleteVideo(id) {
    const s = await db();
    check(await s.from("videos").delete().eq("id", id));
  },

  async listFavoriteIds(userId) {
    const s = await db();
    return rows(await s.from("favorites").select("video_id").eq("user_id", userId)).map((r) => r.video_id as string);
  },
  async setFavorite(userId, videoId, on) {
    const s = await db();
    if (on) check(await s.from("favorites").upsert({ user_id: userId, video_id: videoId }));
    else check(await s.from("favorites").delete().eq("user_id", userId).eq("video_id", videoId));
  },

  async listHistory(userId) {
    const s = await db();
    return rows(
      await s
        .from("watch_history")
        .select("video_id,position_seconds,duration_seconds,updated_at")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false }),
    );
  },
  async saveProgress(userId, videoId, position, duration) {
    const s = await db();
    check(
      await s.from("watch_history").upsert({
        user_id: userId,
        video_id: videoId,
        position_seconds: position,
        duration_seconds: duration,
        updated_at: new Date().toISOString(),
      }),
    );
  },
  async countWatchedVideos() {
    const s = await db();
    const watched = rows(await s.from("watch_history").select("video_id"));
    return new Set(watched.map((r) => r.video_id)).size;
  },

  async deleteAccount() {
    // The database function always deletes the calling user, whoever that is.
    const s = await db();
    check(await s.rpc("delete_my_account"));
  },

  async getSettings() {
    const s = await db();
    const row = check(await s.from("settings").select("library_name").eq("id", 1).maybeSingle());
    return { library_name: row?.library_name ?? "My video library" };
  },
  async updateSettings(settings) {
    const s = await db();
    check(await s.from("settings").update(settings).eq("id", 1));
  },

  async coverUrls(paths) {
    const out: Record<string, string> = {};
    const stored = paths.filter((p) => !p.startsWith("/"));
    paths.filter((p) => p.startsWith("/")).forEach((p) => (out[p] = p));
    if (stored.length) {
      const s = await db();
      const signed = rows(await s.storage.from("covers").createSignedUrls(stored, 60 * 60));
      signed.forEach((x) => {
        if (x.path && x.signedUrl) out[x.path] = x.signedUrl;
      });
    }
    return out;
  },
  async uploadCover(file) {
    const s = await db();
    const ext = (file.name.split(".").pop() || "jpg").replace(/[^a-z0-9]/gi, "").slice(0, 5);
    const name = `${randomUUID()}.${ext}`;
    check(await s.storage.from("covers").upload(name, file, { contentType: file.type }));
    return name;
  },
  async deleteCover(p) {
    if (p.startsWith("/")) return;
    const s = await db();
    await s.storage.from("covers").remove([p]);
  },
};
