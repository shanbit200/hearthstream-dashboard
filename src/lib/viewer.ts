import "server-only";
import { repo } from "./data";
import type { User } from "./types";

/** Shared by the website's server actions and the mobile API. False = not allowed or not valid. */
const canSee = async (user: User, videoId: string) =>
  Boolean(await repo.getVideo(videoId, { all: user.role === "admin" }));

export async function setFavoriteFor(user: User, videoId: string, on: boolean): Promise<boolean> {
  if (!(await canSee(user, videoId))) return false;
  await repo.setFavorite(user.id, videoId, on);
  return true;
}

export async function saveProgressFor(user: User, videoId: string, position: number, duration: number): Promise<boolean> {
  if (!Number.isFinite(position) || !Number.isFinite(duration) || duration <= 0) return false;
  if (!(await canSee(user, videoId))) return false;
  await repo.saveProgress(user.id, videoId, Math.max(0, Math.min(position, duration)), duration);
  return true;
}
