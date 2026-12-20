import type { Metadata } from "next";
import { PageHeading } from "@/components/VideoCard";
import { SettingsForm } from "@/components/studio/SettingsForm";
import { requireAdmin } from "@/lib/auth";
import { localMode, streamConfigured } from "@/lib/config";
import { repo } from "@/lib/data";

export const metadata: Metadata = { title: "Settings" };

export default async function StudioSettings() {
  await requireAdmin();
  const settings = await repo.getSettings();
  return (
    <>
      <PageHeading title="Settings" text="Library details and connected services." />
      <SettingsForm name={settings.library_name} />
      <div className="note" style={{ marginTop: 20, maxWidth: 820 }}>
        <b>Accounts and data:</b> {localMode ? "Local development mode (stored in .data/)" : "Supabase"}
        <br />
        <b>Video uploads:</b> {streamConfigured ? "Cloudflare Stream" : localMode ? "Saved on this computer (local mode)" : "Not set up. Add the CF_* settings to enable uploads; links still work."}
      </div>
    </>
  );
}
