import type { Metadata } from "next";
import { PageHeading } from "@/components/VideoCard";
import { CategoryManager } from "@/components/studio/CategoryManager";
import { requireAdmin } from "@/lib/auth";
import { repo } from "@/lib/data";

export const metadata: Metadata = { title: "Categories" };

export default async function StudioCategories() {
  await requireAdmin();
  const [categories, videos] = await Promise.all([repo.listCategories(), repo.listVideos({ all: true })]);
  const counts: Record<string, number> = {};
  videos.forEach((v) => v.category_id && (counts[v.category_id] = (counts[v.category_id] ?? 0) + 1));
  return (
    <>
      <PageHeading title="Categories" text="Organise your library into collections." />
      <CategoryManager categories={categories} counts={counts} />
    </>
  );
}
