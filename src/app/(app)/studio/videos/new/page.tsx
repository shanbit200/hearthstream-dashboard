import type { Metadata } from "next";
import { PageHeading } from "@/components/VideoCard";
import { VideoForm } from "@/components/studio/VideoForm";
import { requireAdmin } from "@/lib/auth";
import { repo } from "@/lib/data";

export const metadata: Metadata = { title: "Add video" };

export default async function NewVideo() {
  await requireAdmin();
  const categories = await repo.listCategories();
  return (
    <>
      <PageHeading title="Add video" text="Upload a file or paste a link, then choose who can see it." />
      <VideoForm categories={categories} />
    </>
  );
}
