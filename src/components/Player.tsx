"use client";

import { useEffect, useRef, useState } from "react";
import { saveProgress } from "@/app/actions/viewer";

function explain(status: number | undefined): string {
  if (status === 401 || status === 403)
    return "Cloudflare Stream refused the playback link. The signing key settings (CF_STREAM_SIGNING_KEY_ID / _JWK) probably don't match.";
  if (status === 404) return "Cloudflare Stream couldn't find this video. It may have been deleted.";
  if (!status)
    return "Couldn't reach the video server. Check CF_STREAM_CUSTOMER_CODE: it should be only the code after “customer-”.";
  return `The video server returned an error (${status}).`;
}

/**
 * Plays MP4/WebM directly and HLS (.m3u8) through hls.js, or natively where
 * hls.js isn't supported (iPhone Safari). Saves progress for "continue watching".
 */
export function Player({ id, src, poster, startAt }: { id: string; src: string; poster: string | null; startAt: number }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let destroyed = false;
    let hls: { destroy(): void } | null = null;
    let lastSaved = 0;
    setError("");

    const isHls = /\.m3u8(\?|$)/.test(src);
    const onNativeError = () => setError(isHls ? explain(undefined) : "This video file couldn't be played. Check that the link points straight to an MP4 or WebM file.");

    if (isHls) {
      import("hls.js").then(({ default: Hls }) => {
        if (destroyed) return;
        if (Hls.isSupported()) {
          const h = new Hls();
          h.on(Hls.Events.ERROR, (_e, data) => {
            if (data.fatal) setError(explain(data.response?.code || undefined));
          });
          h.loadSource(src);
          h.attachMedia(video);
          hls = h;
        } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = src;
        } else {
          setError("This browser can't play streaming video. Try Chrome, Edge, Firefox or Safari.");
        }
      });
    } else {
      video.src = src;
    }

    const onMeta = () => {
      if (startAt > 1 && startAt < video.duration - 2) video.currentTime = startAt;
    };
    const save = () => {
      if (!video.duration || !Number.isFinite(video.duration)) return;
      lastSaved = Date.now();
      void saveProgress(id, video.currentTime, video.duration);
    };
    const onTime = () => {
      if (Date.now() - lastSaved > 10000) save();
    };

    video.addEventListener("error", onNativeError);
    video.addEventListener("loadedmetadata", onMeta);
    video.addEventListener("timeupdate", onTime);
    video.addEventListener("pause", save);
    video.addEventListener("ended", save);
    return () => {
      destroyed = true;
      if (video.currentTime > 0) save();
      video.removeEventListener("error", onNativeError);
      video.removeEventListener("loadedmetadata", onMeta);
      video.removeEventListener("timeupdate", onTime);
      video.removeEventListener("pause", save);
      video.removeEventListener("ended", save);
      hls?.destroy();
    };
  }, [id, src, startAt]);

  return (
    <div>
      <video ref={ref} className="player" controls playsInline preload="metadata" poster={poster ?? undefined} />
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
