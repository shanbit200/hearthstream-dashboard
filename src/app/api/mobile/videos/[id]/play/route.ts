import { repo } from "@/lib/data";
import { asUser, fail, isId, ok } from "@/lib/mobile-api";
import { playbackSource } from "@/lib/stream";

/** A short-lived playback link. The signing key never leaves the server. */
export async function GET(_request: Request, ctx: RouteContext<"/api/mobile/videos/[id]/play">) {
  const { id } = await ctx.params;
  return asUser(async () => {
    const video = isId(id) ? await repo.getVideo(id, { all: false }) : null;
    const src = video && (await playbackSource(video));
    if (!src) return fail(404, "This video isn't available.");
    return ok({ src, hls: /\.m3u8(\?|$)/.test(src) });
  });
}
