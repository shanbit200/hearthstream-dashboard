import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { getCurrentUser } from "@/lib/auth";
import { localMode } from "@/lib/config";
import { COVER_DIR, UPLOAD_DIR } from "@/lib/data/local";

const TYPES: Record<string, string> = {
  mp4: "video/mp4", m4v: "video/mp4", mov: "video/quicktime", webm: "video/webm", mkv: "video/x-matroska",
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif",
};

/** Local development only: serves uploaded videos (with seeking) and covers. */
export async function GET(request: Request, ctx: RouteContext<"/api/media/[kind]/[name]">) {
  const { kind, name } = await ctx.params;
  if (!localMode || !(await getCurrentUser())) return new Response("Not found", { status: 404 });
  const dir = kind === "uploads" ? UPLOAD_DIR : kind === "covers" ? COVER_DIR : null;
  if (!dir) return new Response("Not found", { status: 404 });

  const file = path.join(dir, path.basename(name));
  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) return new Response("Not found", { status: 404 });

  const type = TYPES[path.extname(file).slice(1).toLowerCase()] ?? "application/octet-stream";
  const headers = { "Content-Type": type, "Accept-Ranges": "bytes", "Cache-Control": "private, max-age=3600" };
  const range = /bytes=(\d*)-(\d*)/.exec(request.headers.get("range") ?? "");

  if (range && (range[1] || range[2])) {
    let start = range[1] ? Number(range[1]) : info.size - Number(range[2]);
    let end = range[1] && range[2] ? Number(range[2]) : info.size - 1;
    start = Math.max(0, start);
    end = Math.min(end, info.size - 1);
    if (start > end) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${info.size}` } });
    const body = Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream;
    return new Response(body, {
      status: 206,
      headers: { ...headers, "Content-Length": String(end - start + 1), "Content-Range": `bytes ${start}-${end}/${info.size}` },
    });
  }
  const body = Readable.toWeb(createReadStream(file)) as ReadableStream;
  return new Response(body, { headers: { ...headers, "Content-Length": String(info.size) } });
}
