"use client";

import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { saveVideo, type FormState } from "@/app/actions/studio";
import type { Category, Video } from "@/lib/types";

type Mode = "file" | "url";
type Uploaded = { source: "stream"; stream_uid: string } | { source: "local"; local_file: string };

/** Cloudflare needs chunks that are multiples of 256 KiB and at least 5 MiB; 50 MiB is its recommendation. */
const CHUNK = 50 * 1024 * 1024;

/** Resumable upload to Cloudflare Stream, in chunks, so large files and flaky connections work. */
async function uploadToStream(file: File, endpoint: string, onProgress: (pct: number) => void): Promise<Uploaded> {
  const { Upload } = await import("tus-js-client");
  return new Promise((resolve, reject) => {
    let uid = "";
    const up = new Upload(file, {
      endpoint,
      chunkSize: CHUNK,
      retryDelays: [0, 3000, 10000, 30000],
      metadata: { name: file.name, filetype: file.type },
      removeFingerprintOnSuccess: true,
      onAfterResponse(req, res) {
        // Our endpoint answers the creation request with Stream's video id.
        const id = res.getHeader("stream-media-id");
        if (req.getMethod() === "POST" && id) uid = id;
      },
      onProgress: (sent, total) => onProgress(Math.round((100 * sent) / total)),
      onError: (err) => {
        const status = (err as { originalResponse?: { getStatus(): number } }).originalResponse?.getStatus();
        reject(
          new Error(
            status === 413
              ? "This file is larger than Cloudflare Stream accepts (30 GB)."
              : status === 403
                ? "Only admins can upload videos."
                : "The upload stopped. Check your connection and try again; it will resume where it left off.",
          ),
        );
      },
      onSuccess: () => (uid ? resolve({ source: "stream", stream_uid: uid }) : reject(new Error("Cloudflare didn't return a video id. Try again."))),
    });
    // Resume an earlier, interrupted upload of the same file if there is one.
    up.findPreviousUploads().then((previous) => {
      if (previous.length) up.resumeFromPreviousUpload(previous[0]);
      up.start();
    });
  });
}

/** Local development only: one PUT to this server. */
function uploadLocal(file: File, url: string, name: string, onProgress: (pct: number) => void): Promise<Uploaded> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((100 * e.loaded) / e.total));
    xhr.onerror = () => reject(new Error("The upload was interrupted. Check your connection and try again."));
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300 ? resolve({ source: "local", local_file: name }) : reject(new Error(`Upload failed (${xhr.status}).`));
    xhr.open("PUT", url);
    xhr.send(file);
  });
}

/** Asks the server where the file should go, then sends it there with progress. */
async function upload(file: File, onProgress: (pct: number) => void): Promise<Uploaded> {
  const r = await fetch("/api/uploads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename: file.name }),
  });
  const target = await r.json();
  if (!r.ok) throw new Error(target.error ?? "Couldn't start the upload.");
  return target.kind === "stream"
    ? uploadToStream(file, target.endpoint, onProgress)
    : uploadLocal(file, target.uploadURL, target.name, onProgress);
}

/** Reads the duration from the file in the browser, so the card can show it straight away. */
function probeDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const v = document.createElement("video");
    const url = URL.createObjectURL(file);
    const done = (d: number | null) => {
      URL.revokeObjectURL(url);
      resolve(d);
    };
    setTimeout(() => done(null), 4000);
    v.preload = "metadata";
    v.onloadedmetadata = () => done(Number.isFinite(v.duration) ? v.duration : null);
    v.onerror = () => done(null);
    v.src = url;
  });
}

export function VideoForm({ video, categories, coverUrl }: { video?: Video; categories: Category[]; coverUrl?: string | null }) {
  const [state, action, saving] = useActionState<FormState, FormData>(saveVideo, {});
  const [mode, setMode] = useState<Mode>(video?.source === "url" ? "url" : "file");
  const [progress, setProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState("");
  const [preview, setPreview] = useState<string | null>(coverUrl ?? null);
  const busy = saving || progress !== null;

  async function submit(form: FormData) {
    setUploadError("");
    const file = form.get("file");
    form.delete("file");
    if (mode === "file" && file instanceof File && file.size) {
      try {
        setProgress(0);
        const [result, duration] = await Promise.all([upload(file, setProgress), probeDuration(file)]);
        Object.entries(result).forEach(([k, v]) => form.set(k, v));
        if (duration) form.set("duration_seconds", String(duration));
      } catch (e) {
        setUploadError((e as Error).message);
        setProgress(null);
        return;
      }
      setProgress(null);
    } else if (mode === "url" && String(form.get("source_url") ?? "").trim() && form.get("source_url") !== (video?.source_url ?? "")) {
      form.set("source", "url");
    } else {
      form.set("source", "keep");
    }
    startTransition(() => action(form));
  }

  return (
    <form className="form-panel" action={submit}>
      {video && <input type="hidden" name="id" value={video.id} />}
      <div className="formgrid">
        <label className="field full">
          Video title
          <input name="title" required maxLength={100} placeholder="e.g. A weekend in the hills" defaultValue={video?.title} />
        </label>

        <div className="field full">
          Video source
          <div className="segment" role="group" aria-label="Video source">
            <button type="button" className={mode === "file" ? "active" : ""} aria-pressed={mode === "file"} onClick={() => setMode("file")}>
              Upload a file
            </button>
            <button type="button" className={mode === "url" ? "active" : ""} aria-pressed={mode === "url"} onClick={() => setMode("url")}>
              Paste a link
            </button>
          </div>
          {mode === "file" ? (
            <>
              <input name="file" type="file" accept="video/*" required={!video} />
              <small>
                {video ? "Leave empty to keep the current video. " : ""}MP4, MOV or WebM, up to 30 GB. Keep this page open while it uploads; if the connection drops, choose the same file again to resume.
              </small>
            </>
          ) : (
            <>
              <input name="source_url" type="url" required={!video || video.source !== "url"} placeholder="https://example.com/video.mp4" defaultValue={video?.source_url ?? ""} />
              <small>A direct link to an MP4, WebM or HLS (.m3u8) file. YouTube and Drive page links won&apos;t play.</small>
            </>
          )}
        </div>

        <label className="field">
          Category
          <select name="category_id" defaultValue={video?.category_id ?? ""}>
            <option value="">Uncategorised</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          Status
          <select name="status" defaultValue={video?.status ?? "published"}>
            <option value="published">Published: viewers can watch it</option>
            <option value="draft">Draft: only admins see it</option>
          </select>
        </label>

        <label className="field full">
          Description
          <textarea name="description" maxLength={2000} placeholder="What's this video about?" defaultValue={video?.description} />
        </label>

        <div className="field full">
          Cover image
          <div className="row">
            <div className="cover-preview" style={preview ? { backgroundImage: `url("${preview}")` } : undefined} aria-hidden="true" />
            <div style={{ display: "grid", gap: 8, flex: 1, minWidth: 200 }}>
              <input
                name="cover"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  setPreview(f ? URL.createObjectURL(f) : (coverUrl ?? null));
                }}
              />
              <small>JPG or PNG, under 5 MB. Without one, uploaded videos use a frame from the video.</small>
              {video?.cover_path && (
                <label className="check">
                  <input type="checkbox" name="remove_cover" /> Remove the current cover
                </label>
              )}
            </div>
          </div>
        </div>

        <label className="field full check">
          <input type="checkbox" name="featured" defaultChecked={video?.featured} /> Feature this video on the home page
        </label>
      </div>

      {progress !== null && (
        <div aria-live="polite">
          <div className="upload-bar">
            <i style={{ width: `${progress}%` }} />
          </div>
          <small className="muted">Uploading… {progress}%</small>
        </div>
      )}
      <p className="form-error" role="alert">
        {uploadError || state.error}
      </p>

      <div className="form-footer">
        <Link className="btn ghost" href="/studio/videos">
          Cancel
        </Link>
        <button className="btn" type="submit" disabled={busy}>
          {progress !== null ? "Uploading…" : saving ? "Saving…" : video ? "Save changes" : "Add video"}
        </button>
      </div>
    </form>
  );
}
