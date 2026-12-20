"use server";

import { refresh } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { repo } from "@/lib/data";

export async function toggleFavorite(videoId: string, on: boolean): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  if (!(await repo.getVideo(videoId, { all: user.role === "admin" }))) return;
  await repo.setFavorite(user.id, videoId, on);
  refresh();
}

export async function saveProgress(videoId: string, position: number, duration: number): Promise<void> {
  const user = await getCurrentUser();
  if (!user) return;
  if (!Number.isFinite(position) || !Number.isFinite(duration) || duration <= 0) return;
  if (!(await repo.getVideo(videoId, { all: user.role === "admin" }))) return;
  await repo.saveProgress(user.id, videoId, Math.max(0, Math.min(position, duration)), duration);
}
