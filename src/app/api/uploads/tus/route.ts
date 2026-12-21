import { getCurrentUser } from "@/lib/auth";
import { streamConfigured } from "@/lib/config";
import { createTusUpload } from "@/lib/stream";

const MAX_BYTES = 30 * 1024 ** 3; // Stream's limit for one file.

/**
 * tus "creation" step. The browser's tus client POSTs here; we ask Cloudflare
 * Stream for a one-time upload URL and hand it back in the Location header.
 * The file itself then goes from the browser straight to Cloudflare.
 */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (user?.role !== "admin") return new Response("Not allowed", { status: 403 });
  if (!streamConfigured) return new Response("Cloudflare Stream is not configured", { status: 501 });

  const length = Number(request.headers.get("upload-length"));
  if (!Number.isFinite(length) || length <= 0 || length > MAX_BYTES) {
    return new Response("File is empty or larger than 30 GB", { status: 413 });
  }

  // Keep only the file name from the client's metadata ("name <base64>, ...").
  const meta = request.headers.get("upload-metadata") ?? "";
  const encoded = /(?:^|,)\s*name\s+([A-Za-z0-9+/=]+)/.exec(meta)?.[1];
  const name = encoded ? Buffer.from(encoded, "base64").toString("utf8").slice(0, 200) : "video";

  try {
    const { location, uid } = await createTusUpload(length, name);
    return new Response(null, {
      status: 201,
      headers: {
        Location: location,
        "stream-media-id": uid,
        "Tus-Resumable": "1.0.0",
        "Access-Control-Expose-Headers": "Location, stream-media-id",
      },
    });
  } catch (e) {
    return new Response((e as Error).message, { status: 502 });
  }
}
