import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { localMode, streamConfigured } from "@/lib/config";
import { createDirectUpload } from "@/lib/stream";

/** Hands the Studio a place to send a video file. Admins only. */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (user?.role !== "admin") return NextResponse.json({ error: "Not allowed." }, { status: 403 });

  if (streamConfigured) {
    try {
      const { uploadURL, uid } = await createDirectUpload();
      return NextResponse.json({ kind: "stream", uploadURL, uid });
    } catch (e) {
      return NextResponse.json({ error: (e as Error).message }, { status: 502 });
    }
  }

  if (localMode) {
    const { filename } = (await request.json().catch(() => ({}))) as { filename?: string };
    const ext = (String(filename ?? "").split(".").pop() || "mp4").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "mp4";
    const name = `${randomUUID()}.${ext}`;
    return NextResponse.json({ kind: "local", uploadURL: `/api/uploads/local/${name}`, name });
  }

  return NextResponse.json(
    { error: "Video uploads need Cloudflare Stream. Add the CF_* settings, or paste a video link instead." },
    { status: 501 },
  );
}
