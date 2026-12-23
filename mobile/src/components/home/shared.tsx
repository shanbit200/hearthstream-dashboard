import { ScrollView, View } from "react-native";
import { useLayout } from "@/lib/layout";
import type { Library, Video } from "@/lib/library";
import { Grid } from "../Grid";
import { BIG_ROW_COVER, ResumeCard, ROW_COVER, VideoRow } from "../VideoRow";
import { SectionHead } from "../ui";

export type HomeProps = { library: Library; featured: Video };

export function continuing(library: Library): Video[] {
  return library.videos
    .filter((v) => v.resumeAt > 0)
    .sort((a, b) => (b.lastWatched ?? "").localeCompare(a.lastWatched ?? ""))
    .slice(0, 8);
}

export function ContinueWatching({ library }: { library: Library }) {
  const { tablet, wide, gutter, rows } = useLayout();
  const videos = continuing(library);
  if (!videos.length) return null;
  if (tablet) {
    // One row, the most recent first. The rest are in Watch history.
    return (
      <View style={{ marginTop: 14 }}>
        <SectionHead title="Continue watching" />
        <View style={{ marginTop: 4 }}>
          <Grid columns={rows}>{videos.slice(0, Math.max(rows, 2)).map((v) => <VideoRow key={v.id} v={v} history cover={wide && rows === 3 ? BIG_ROW_COVER : ROW_COVER} />)}</Grid>
        </View>
      </View>
    );
  }
  return (
    <View style={{ marginTop: 16 }}>
      <SectionHead title="Continue watching" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -gutter }} contentContainerStyle={{ paddingHorizontal: gutter, gap: 14, paddingTop: 4 }}>
        {videos.map((v) => <ResumeCard key={v.id} v={v} />)}
      </ScrollView>
    </View>
  );
}
