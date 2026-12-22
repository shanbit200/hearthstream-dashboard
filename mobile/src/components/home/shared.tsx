import { ScrollView, View } from "react-native";
import type { Library, Video } from "@/lib/library";
import { ResumeCard } from "../VideoRow";
import { SectionHead } from "../ui";

export type HomeProps = { library: Library; featured: Video };

export function continuing(library: Library): Video[] {
  return library.videos
    .filter((v) => v.resumeAt > 0)
    .sort((a, b) => (b.lastWatched ?? "").localeCompare(a.lastWatched ?? ""))
    .slice(0, 8);
}

export function ContinueWatching({ library }: { library: Library }) {
  const videos = continuing(library);
  if (!videos.length) return null;
  return (
    <View style={{ marginTop: 16 }}>
      <SectionHead title="Continue watching" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20, gap: 14, paddingTop: 4 }}>
        {videos.map((v) => <ResumeCard key={v.id} v={v} />)}
      </ScrollView>
    </View>
  );
}
