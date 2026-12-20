"use client";

import Link from "next/link";
import { useTransition } from "react";
import { deleteVideo, togglePublished } from "@/app/actions/studio";

export function RowActions({ id, title, published }: { id: string; title: string; published: boolean }) {
  const [pending, start] = useTransition();
  return (
    <div className="table-controls">
      <Link className="btn ghost sm" href={`/studio/videos/${id}`}>
        Edit
      </Link>
      <button className="btn secondary sm" disabled={pending} onClick={() => start(() => togglePublished(id))}>
        {published ? "Unpublish" : "Publish"}
      </button>
      <button
        className="btn danger sm"
        disabled={pending}
        onClick={() => {
          if (confirm(`Delete “${title}” from your library? This can't be undone.`)) start(() => deleteVideo(id));
        }}
      >
        Delete
      </button>
    </div>
  );
}
