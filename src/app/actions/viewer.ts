"use server";

import { refresh } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { saveProgressFor, setFavoriteFor } from "@/lib/viewer";

export async function toggleFavorite(videoId: string, on: boolean): Promise<void> {
  const user = await getCurrentUser();
  if (user && (await setFavoriteFor(user, videoId, on))) refresh();
}

export async function saveProgress(videoId: string, position: number, duration: number): Promise<void> {
  const user = await getCurrentUser();
  if (user) await saveProgressFor(user, videoId, position, duration);
}
