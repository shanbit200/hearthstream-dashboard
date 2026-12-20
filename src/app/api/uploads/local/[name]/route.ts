import { createWriteStream } from "node:fs";
import { mkdir, unlink } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import type { ReadableStream as WebReadableStream } from "node:stream/web";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { localMode } from "@/lib/config";
import { UPLOAD_DIR } from "@/lib/data/local";

const NAME = /^[0-9a-f-]{36}\.[a-z0-9]{1,5}$/;

/** Local development only: streams the uploaded file into .data/uploads. */
export async function PUT(request: Request, ctx: RouteContext<"/api/uploads/local/[name]">) {
  const { name } = await ctx.params;
  const user = await getCurrentUser();
  if (!localMode || user?.role !== "admin") return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  if (!NAME.test(name) || !request.body) return NextResponse.json({ error: "Bad upload." }, { status: 400 });

  await mkdir(UPLOAD_DIR, { recursive: true });
  const dest = path.join(UPLOAD_DIR, name);
  try {
    await pipeline(Readable.fromWeb(request.body as unknown as WebReadableStream), createWriteStream(dest, { flags: "wx" }));
  } catch {
    await unlink(dest).catch(() => undefined);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
