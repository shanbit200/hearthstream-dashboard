import "server-only";
import { importJWK, SignJWT } from "jose";
import { streamConfigured } from "./config";
import type { Video } from "./types";

/**
 * Cloudflare Stream helpers. Videos are created with requireSignedURLs, so
 * every playback and thumbnail URL carries a short-lived token signed here.
 */
const api = () =>
  `https://api.cloudflare.com/client/v4/accounts/${process.env.CF_ACCOUNT_ID}/stream`;

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(api() + path, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.CF_STREAM_API_TOKEN}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });
  const body = (await res.json().catch(() => ({}))) as {
    success?: boolean;
    result?: T;
    errors?: { message: string }[];
  };
  if (!res.ok || !body.success) {
    throw new Error(body.errors?.[0]?.message || `Cloudflare Stream request failed (${res.status})`);
  }
  return body.result as T;
}

/**
 * Starts a resumable (tus) upload on Stream and returns the one-time URL the
 * browser sends the file to in chunks. Works for files up to 30 GB.
 */
export async function createTusUpload(length: number, name: string): Promise<{ location: string; uid: string }> {
  const b64 = (v: string) => Buffer.from(v, "utf8").toString("base64");
  const res = await fetch(`${api()}?direct_user=true`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.CF_STREAM_API_TOKEN}`,
      "Tus-Resumable": "1.0.0",
      "Upload-Length": String(length),
      "Upload-Metadata": [`name ${b64(name || "video")}`, "requiresignedurls", `maxdurationseconds ${b64(String(4 * 60 * 60))}`].join(","),
    },
    cache: "no-store",
  });
  const location = res.headers.get("location");
  const uid = res.headers.get("stream-media-id");
  if (res.status !== 201 || !location || !uid) {
    const body = (await res.json().catch(() => ({}))) as { errors?: { message: string }[] };
    throw new Error(body.errors?.[0]?.message || `Cloudflare Stream refused the upload (${res.status})`);
  }
  return { location, uid };
}

export async function getStreamVideo(
  uid: string,
): Promise<{ readyToStream: boolean; duration: number; status?: { state?: string } }> {
  return call(`/${uid}`);
}

export async function deleteStreamVideo(uid: string): Promise<void> {
  await fetch(`${api()}/${uid}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${process.env.CF_STREAM_API_TOKEN}` },
  });
}

let keyPromise: ReturnType<typeof importJWK> | null = null;

async function signToken(uid: string, ttlSeconds = 4 * 60 * 60): Promise<string> {
  if (!keyPromise) {
    const jwk = JSON.parse(Buffer.from(process.env.CF_STREAM_SIGNING_KEY_JWK!, "base64").toString("utf8"));
    keyPromise = importJWK(jwk, "RS256");
  }
  return new SignJWT({ sub: uid, kid: process.env.CF_STREAM_SIGNING_KEY_ID })
    .setProtectedHeader({ alg: "RS256", kid: process.env.CF_STREAM_SIGNING_KEY_ID })
    .setExpirationTime(Math.floor(Date.now() / 1000) + ttlSeconds)
    .sign(await keyPromise);
}

/** Accepts the bare code, "customer-<code>" or the full hostname, since all three get pasted. */
function customerCode(): string {
  return (process.env.CF_STREAM_CUSTOMER_CODE ?? "")
    .trim()
    .replace(/^https?:\/\//, "")
    .replace(/\.cloudflarestream\.com.*$/, "")
    .replace(/^customer-/, "");
}

const host = () => `https://customer-${customerCode()}.cloudflarestream.com`;

/** The URL the player should load for this video. */
export async function playbackSource(video: Video): Promise<string | null> {
  if (video.source === "stream" && video.stream_uid && streamConfigured) {
    return `${host()}/${await signToken(video.stream_uid)}/manifest/video.m3u8`;
  }
  if (video.source === "local" && video.local_file) {
    return `/api/media/uploads/${encodeURIComponent(video.local_file)}`;
  }
  return video.source_url;
}

/** Stream's own thumbnail, for videos uploaded without a cover image. */
export async function streamThumbnail(uid: string): Promise<string> {
  return `${host()}/${await signToken(uid)}/thumbnails/thumbnail.jpg?time=2s&height=480`;
}
