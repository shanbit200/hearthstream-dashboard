"use client";

import Link from "next/link";
import { startTransition, useActionState, useState } from "react";
import { saveVideo, type FormState } from "@/app/actions/studio";
import type { Category, Video } from "@/lib/types";

type Mode = "file" | "url";
type Uploaded = { source: "stream"; stream_uid: string } | { source: "local"; local_file: string };

/** Sends the file with progress, to Cloudflare Stream or (in local mode) to this server. */
function upload(file: File, onProgress: (pct: number) => void): Promise<Uploaded> {
  return fetch("/api/uploads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename: file.name }),
  })
    .then(async (r) => {
      const body = await r.json();
      if (!r.ok) throw new Error(body.error ?? "Couldn't start the upload.");
      return body as { kind: "stream" | "local"; uploadURL: string; uid?: string; name?: string };
    })
    .then(
      (target) =>
        new Promise<Uploaded>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((100 * e.loaded) / e.total));
          xhr.onerror = () => reject(new Error("The upload was interrupted. Check your connection and try again."));
          xhr.onload = () => {
            if (xhr.status < 200 || xhr.status >= 300) return reject(new Error(`Upload failed (${xhr.status}).`));
            resolve(target.kind === "stream" ? { source: "stream", stream_uid: target.uid! } : { source: "local", local_file: target.name! });
          };
          if (target.kind === "stream") {
            const data = new FormData();
            data.append("file", file);
            xhr.open("POST", target.uploadURL);
            xhr.send(data);
          } else {
            xhr.open("PUT", target.uploadURL);
            xhr.send(file);
          }
        }),
    );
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
                {video ? "Leave empty to keep the current video. " : ""}MP4, MOV or WebM, up to 200 MB. Large files keep uploading while you wait on this page.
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
