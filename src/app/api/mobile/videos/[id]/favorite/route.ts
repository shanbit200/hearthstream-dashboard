import { asUser, fail, isId, ok } from "@/lib/mobile-api";
import { setFavoriteFor } from "@/lib/viewer";

export async function PUT(request: Request, ctx: RouteContext<"/api/mobile/videos/[id]/favorite">) {
  const { id } = await ctx.params;
  return asUser(async (user) => {
    const body = (await request.json().catch(() => null)) as { on?: unknown } | null;
    if (typeof body?.on !== "boolean") return fail(400, "Expected { on: true or false }.");
    if (!isId(id) || !(await setFavoriteFor(user, id, body.on))) return fail(404, "This video isn't available.");
    return ok({ on: body.on });
  });
}
