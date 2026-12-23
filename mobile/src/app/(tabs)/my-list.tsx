import { router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { Grid } from "@/components/Grid";
import { LibraryScreen } from "@/components/Screen";
import { BIG_ROW_COVER, ROW_COVER, VideoCard, VideoRow } from "@/components/VideoRow";
import { Heading, Message, SectionHead, Txt } from "@/components/ui";
import { useLayout } from "@/lib/layout";
import type { Video } from "@/lib/library";
import { useTheme } from "@/lib/theme";

const TABS = [{ id: "favorites", name: "Favorites" }, { id: "history", name: "Watch history" }] as const;

function Favorites({ videos }: { videos: Video[] }) {
  const { tablet } = useLayout();
  if (!videos.length) return <Message title="No favorites yet" body="Tap My list on a video to keep it here." />;
  if (tablet) return <Grid columns={2} gap={24}>{videos.map((v) => <VideoCard key={v.id} v={v} />)}</Grid>;
  return <View style={{ gap: 18 }}>{videos.map((v) => <VideoRow key={v.id} v={v} />)}</View>;
}

function History({ videos }: { videos: Video[] }) {
  const { tablet, wide, content } = useLayout();
  if (!videos.length) return <Message title="Nothing watched yet" body="Videos you play will show up here." />;
  const cover = !tablet ? undefined : wide && content < 1000 ? ROW_COVER : BIG_ROW_COVER;
  return <View style={{ gap: tablet ? 22 : 18 }}>{videos.map((v) => <VideoRow key={v.id} v={v} history cover={cover} />)}</View>;
}

export default function MyList() {
  const t = useTheme();
  const { tablet, wide } = useLayout();
  const history = useLocalSearchParams<{ tab?: string }>().tab === "history";
  return (
    <LibraryScreen>
      {({ videos }) => {
        const favorites = videos.filter((v) => v.favorite);
        const watched = videos.filter((v) => v.lastWatched).sort((a, b) => b.lastWatched!.localeCompare(a.lastWatched!));
        const title = <Heading size={tablet ? 44 : 34} style={{ marginBottom: 16 }}>My list</Heading>;
        if (wide) {
          return (
            <>
              {title}
              <View style={{ flexDirection: "row", gap: 44 }}>
                <View style={{ flex: 1.45, gap: 8 }}><SectionHead title="Favorites" /><Favorites videos={favorites} /></View>
                <View style={{ flex: 1, gap: 8 }}><SectionHead title="Watch history" /><History videos={watched} /></View>
              </View>
            </>
          );
        }
        return (
          <>
            {title}
            <View style={[s.tabs, { backgroundColor: t.panel, borderColor: t.line }]}>
              {TABS.map(({ id, name }) => {
                const on = (id === "history") === history;
                return (
                  <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => router.setParams({ tab: id })} style={[s.tab, on && { backgroundColor: t.line }]}>
                    <Txt weight={600} color={on ? t.text : t.muted}>{name}</Txt>
                  </Pressable>
                );
              })}
            </View>
            {history ? <History videos={watched} /> : <Favorites videos={favorites} />}
          </>
        );
      }}
    </LibraryScreen>
  );
}

const s = StyleSheet.create({
  tabs: { flexDirection: "row", gap: 4, padding: 4, borderWidth: 1, borderRadius: 10, marginBottom: 22 },
  tab: { flex: 1, minHeight: 44, borderRadius: 7, alignItems: "center", justifyContent: "center" },
});
