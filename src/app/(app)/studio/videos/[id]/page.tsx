import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeading } from "@/components/VideoCard";
import { VideoForm } from "@/components/studio/VideoForm";
import { requireAdmin } from "@/lib/auth";
import { repo } from "@/lib/data";

export const metadata: Metadata = { title: "Edit video" };

export default async function EditVideo({ params }: PageProps<"/studio/videos/[id]">) {
  const { id } = await params;
  await requireAdmin();
  const [video, categories] = await Promise.all([repo.getVideo(id, { all: true }), repo.listCategories()]);
  if (!video) notFound();
  const coverUrl = video.cover_path ? (await repo.coverUrls([video.cover_path]))[video.cover_path] : null;
  return (
    <>
      <PageHeading title="Edit video" text={video.title} />
      <VideoForm video={video} categories={categories} coverUrl={coverUrl} />
    </>
  );
}
