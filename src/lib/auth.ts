import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { localMode } from "./config";
import { bearerToken, createSupabaseServerClient } from "./supabase/server";
import type { Role, User } from "./types";

export const LOCAL_SESSION_COOKIE = "hs_local_user";

const localUsers: Record<Role, User> = {
  admin: { id: "local-admin", email: "admin@local.test", name: "Local Admin", role: "admin" },
  viewer: { id: "local-viewer", email: "viewer@local.test", name: "Local Viewer", role: "viewer" },
};

/** The signed-in user, or null. Read once per request. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  if (localMode) {
    const role = (await bearerToken())?.replace(/^local-/, "") ?? (await cookies()).get(LOCAL_SESSION_COOKIE)?.value;
    return role === "admin" || role === "viewer" ? localUsers[role] : null;
  }

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser(await bearerToken());
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("name,role")
    .eq("id", user.id)
    .maybeSingle();

  const name =
    profile?.name ||
    (user.user_metadata?.name as string | undefined) ||
    (user.user_metadata?.full_name as string | undefined) ||
    user.email?.split("@")[0] ||
    "Viewer";

  return {
    id: user.id,
    email: user.email ?? "",
    name,
    role: profile?.role === "admin" ? "admin" : "viewer",
  };
});

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/");
  return user;
}
