"use client";

import { useEffect, useRef } from "react";
import { saveProgress } from "@/app/actions/viewer";

/** Plays MP4/WebM directly and HLS (.m3u8) through hls.js. Saves progress for "continue watching". */
export function Player({ id, src, poster, startAt }: { id: string; src: string; poster: string | null; startAt: number }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let destroyed = false;
    let hls: { destroy(): void } | null = null;
    let lastSaved = 0;

    const isHls = /\.m3u8(\?|$)/.test(src);
    if (isHls && !video.canPlayType("application/vnd.apple.mpegurl")) {
      import("hls.js").then(({ default: Hls }) => {
        if (destroyed || !Hls.isSupported()) return;
        const h = new Hls();
        h.loadSource(src);
        h.attachMedia(video);
        hls = h;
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

    video.addEventListener("loadedmetadata", onMeta);
    video.addEventListener("timeupdate", onTime);
    video.addEventListener("pause", save);
    video.addEventListener("ended", save);
    return () => {
      destroyed = true;
      if (video.currentTime > 0) save();
      video.removeEventListener("loadedmetadata", onMeta);
      video.removeEventListener("timeupdate", onTime);
      video.removeEventListener("pause", save);
      video.removeEventListener("ended", save);
      hls?.destroy();
    };
  }, [id, src, startAt]);

  return <video ref={ref} className="player" controls playsInline preload="metadata" poster={poster ?? undefined} />;
}
