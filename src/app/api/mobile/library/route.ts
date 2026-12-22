import { loadLibrary } from "@/lib/library";
import { asUser, ok } from "@/lib/mobile-api";

/** Everything the app's screens need, in one request. */
export async function GET() {
  return asUser(async (user) => {
    const { videos, categories, libraryName } = await loadLibrary(user);
    return ok({
      user: { name: user.name, email: user.email, role: user.role },
      libraryName,
      categories,
      videos: videos.map((v) => ({
        id: v.id,
        title: v.title,
        description: v.description,
        categoryId: v.category_id,
        categoryName: v.categoryName,
        featured: v.featured,
        duration: v.duration_seconds,
        createdAt: v.created_at,
        coverUrl: v.coverUrl,
        favorite: v.favorite,
        progress: v.progress,
        resumeAt: v.resumeAt,
        lastWatched: v.lastWatched,
      })),
    });
  });
}
