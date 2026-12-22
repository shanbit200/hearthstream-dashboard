import "server-only";
import { getCurrentUser } from "./auth";
import type { User } from "./types";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export const isId = (id: string) => UUID.test(id);

export const fail = (status: number, error: string) =>
  Response.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

export const ok = (body: unknown) => Response.json(body, { headers: { "Cache-Control": "no-store" } });

/** Runs a mobile route for the signed-in user, and turns failures into JSON. */
export async function asUser(run: (user: User) => Promise<Response>): Promise<Response> {
  const user = await getCurrentUser();
  if (!user) return fail(401, "Please sign in again.");
  try {
    return await run(user);
  } catch (e) {
    console.error("Mobile API:", e);
    return fail(500, "Something went wrong. Please try again.");
  }
}
