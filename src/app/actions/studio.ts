"use server";

import { existsSync } from "node:fs";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { localMode, streamConfigured } from "@/lib/config";
import { repo } from "@/lib/data";
import { UPLOAD_DIR } from "@/lib/data/local";
import { deleteStreamVideo, getStreamVideo } from "@/lib/stream";
import type { VideoInput, VideoSource } from "@/lib/types";

export type FormState = { error?: string; message?: string };

const LOCAL_FILE = /^[0-9a-f-]{36}\.[a-z0-9]{1,5}$/;
const STREAM_UID = /^[0-9a-f]{32}$/;
const MAX_COVER_BYTES = 5 * 1024 * 1024;

export async function saveVideo(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const id = String(form.get("id") ?? "") || null;
  const existing = id ? await repo.getVideo(id, { all: true }) : null;
  if (id && !existing) return { error: "This video no longer exists." };

  const title = String(form.get("title") ?? "").trim();
  if (!title) return { error: "Enter a title." };
  if (title.length > 100) return { error: "Keep the title under 100 characters." };

  const categoryId = String(form.get("category_id") ?? "") || null;
  if (categoryId && !(await repo.listCategories()).some((c) => c.id === categoryId))
    return { error: "Choose a category from the list." };

  const patch: Partial<VideoInput> = {
    title,
    description: String(form.get("description") ?? "").trim().slice(0, 2000),
    category_id: categoryId,
    status: form.get("status") === "published" ? "published" : "draft",
    featured: form.get("featured") === "on",
  };

  // Where the video itself comes from. "keep" leaves an existing source alone.
  const source = String(form.get("source") ?? "keep") as VideoSource | "keep";
  const duration = Number(form.get("duration_seconds")) || null;
  if (source === "stream") {
    const uid = String(form.get("stream_uid") ?? "");
    if (!streamConfigured || !STREAM_UID.test(uid)) return { error: "The upload didn't finish. Try again." };
    Object.assign(patch, { source, stream_uid: uid, source_url: null, local_file: null, ready: false, duration_seconds: duration });
  } else if (source === "local") {
    const file = String(form.get("local_file") ?? "");
    if (!localMode || !LOCAL_FILE.test(file) || !existsSync(path.join(UPLOAD_DIR, file)))
      return { error: "The upload didn't finish. Try again." };
    Object.assign(patch, { source, local_file: file, stream_uid: null, source_url: null, ready: true, duration_seconds: duration });
  } else if (source === "url") {
    const url = String(form.get("source_url") ?? "").trim();
    let ok = false;
    try {
      ok = ["https:", "http:"].includes(new URL(url).protocol);
    } catch {}
    if (!ok) return { error: "Enter a full video link starting with https://" };
    Object.assign(patch, { source, source_url: url, stream_uid: null, local_file: null, ready: true, duration_seconds: duration });
  } else if (!existing) {
    return { error: "Upload a video file or paste a video link." };
  }

  const cover = form.get("cover");
  if (cover instanceof File && cover.size) {
    if (!cover.type.startsWith("image/")) return { error: "The cover must be an image." };
    if (cover.size > MAX_COVER_BYTES) return { error: "Keep the cover image under 5 MB." };
    patch.cover_path = await repo.uploadCover(cover);
    if (existing?.cover_path) await repo.deleteCover(existing.cover_path);
  } else if (form.get("remove_cover") === "on" && existing?.cover_path) {
    await repo.deleteCover(existing.cover_path);
    patch.cover_path = null;
  }

  if (existing) {
    await repo.updateVideo(existing.id, patch);
    if (patch.source) await removeMedia(existing);
  } else {
    await repo.createVideo({
      cover_path: null,
      stream_uid: null,
      source_url: null,
      local_file: null,
      duration_seconds: null,
      ready: false,
      ...patch,
    } as VideoInput);
  }
  redirect("/studio/videos");
}

async function removeMedia(v: { source: VideoSource; stream_uid: string | null; local_file: string | null }) {
  if (v.source === "stream" && v.stream_uid && streamConfigured) await deleteStreamVideo(v.stream_uid).catch(() => undefined);
  if (v.source === "local" && v.local_file) await unlink(path.join(UPLOAD_DIR, path.basename(v.local_file))).catch(() => undefined);
}

export async function deleteVideo(id: string): Promise<void> {
  await requireAdmin();
  const v = await repo.getVideo(id, { all: true });
  if (!v) return;
  await repo.deleteVideo(id);
  await removeMedia(v);
  if (v.cover_path) await repo.deleteCover(v.cover_path);
  refresh();
}

export async function togglePublished(id: string): Promise<void> {
  await requireAdmin();
  const v = await repo.getVideo(id, { all: true });
  if (!v) return;
  await repo.updateVideo(id, { status: v.status === "published" ? "draft" : "published" });
  refresh();
}

/** Asks Stream whether uploads that are still processing have finished. */
export async function refreshProcessing(): Promise<number> {
  await requireAdmin();
  if (!streamConfigured) return 0;
  const pending = (await repo.listVideos({ all: true })).filter((v) => v.source === "stream" && !v.ready && v.stream_uid);
  let done = 0;
  for (const v of pending) {
    try {
      const s = await getStreamVideo(v.stream_uid!);
      if (s.readyToStream) {
        await repo.updateVideo(v.id, { ready: true, duration_seconds: s.duration > 0 ? s.duration : v.duration_seconds });
        done++;
      }
    } catch {
      // Leave it as processing and try again next time.
    }
  }
  if (done) refresh();
  return done;
}

const categoryName = (form: FormData) => String(form.get("name") ?? "").trim().slice(0, 40);

export async function createCategory(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const name = categoryName(form);
  if (!name) return { error: "Enter a category name." };
  try {
    await repo.createCategory(name);
  } catch (e) {
    return { error: (e as Error).message };
  }
  refresh();
  return { message: `Added ${name}.` };
}

export async function renameCategory(id: string, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const name = categoryName(form);
  if (!name) return { error: "Enter a category name." };
  try {
    await repo.renameCategory(id, name);
  } catch (e) {
    return { error: (e as Error).message };
  }
  refresh();
  return { message: "Saved." };
}

export async function deleteCategory(id: string): Promise<void> {
  await requireAdmin();
  await repo.deleteCategory(id);
  refresh();
}

export async function saveSettings(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const name = String(form.get("library_name") ?? "").trim().slice(0, 60);
  if (!name) return { error: "Enter a library name." };
  await repo.updateSettings({ library_name: name });
  refresh();
  return { message: "Settings saved." };
}
