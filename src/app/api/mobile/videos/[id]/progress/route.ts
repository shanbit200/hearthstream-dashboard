import { asUser, fail, isId, ok } from "@/lib/mobile-api";
import { saveProgressFor } from "@/lib/viewer";

export async function PUT(request: Request, ctx: RouteContext<"/api/mobile/videos/[id]/progress">) {
  const { id } = await ctx.params;
  return asUser(async (user) => {
    const body = (await request.json().catch(() => null)) as { position?: unknown; duration?: unknown } | null;
    if (typeof body?.position !== "number" || typeof body.duration !== "number" || body.duration <= 0)
      return fail(400, "Expected { position, duration } in seconds.");
    if (!isId(id) || !(await saveProgressFor(user, id, body.position, body.duration)))
      return fail(404, "This video isn't available.");
    return ok({ saved: true });
  });
}
