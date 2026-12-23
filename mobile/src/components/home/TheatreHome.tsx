import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { clock } from "@/lib/format";
import { useLayout } from "@/lib/layout";
import type { Video } from "@/lib/library";
import { useTheme } from "@/lib/theme";
import { FavoriteButton } from "../FavoriteButton";
import { Grid } from "../Grid";
import { Icon } from "../Icon";
import { playVideo, videoLabel } from "../VideoRow";
import { Cover, Heading, SectionHead, Txt } from "../ui";
import { ContinueWatching, type HomeProps } from "./shared";

function QueueItem({ v, on, onPress }: { v: Video; on?: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={videoLabel(v)}
      accessibilityHint="Puts this video on the big screen"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={({ pressed }) => [s.queue, on !== undefined && { borderWidth: 2, borderColor: on ? t.accent : t.surface }, { backgroundColor: t.surface, opacity: pressed ? 0.75 : 1 }]}
    >
      <Cover url={v.coverUrl} radius={9} style={{ width: 116, height: 68 }} />
      <View style={{ flex: 1, gap: 4 }}>
        <Txt size={17} weight={600} line={1.25} numberOfLines={2}>{v.title}</Txt>
        <Txt size={14} color={t.muted}>{v.duration ? clock(v.duration) : v.categoryName}</Txt>
      </View>
    </Pressable>
  );
}

/** Comfort viewing: one big screen, with a queue that changes what's on it. */
export function TheatreHome({ library, featured }: HomeProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { tablet, wide, height, content, rows } = useLayout();
  const [chosen, setChosen] = useState<string | null>(null);
  const f = library.videos.find((v) => v.id === chosen) ?? featured;
  const next = library.videos.filter((v) => v.id !== f.id).slice(0, 5);
  const stage = (
    <View style={[s.feature, wide && { flex: 1, maxHeight: height - insets.top - 110 }, { backgroundColor: t.panel, borderColor: t.line }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Play ${f.title}`} onPress={() => playVideo(f.id)} style={wide && { flex: 1, minHeight: 300 }}>
        <Cover url={f.coverUrl} radius={0} style={wide ? StyleSheet.absoluteFill : { width: "100%", aspectRatio: 1.63 }} />
        <View style={[StyleSheet.absoluteFill, s.center]}>
          <View style={[s.play, tablet && s.playTablet, { backgroundColor: t.accent }]}><Icon name="play" color={t.onAccent} size={tablet ? 48 : 38} /></View>
        </View>
      </Pressable>
      <View style={s.detail}>
        <View style={{ flex: 1, gap: 4 }}>
          <Txt size={14} weight={600} color={t.accent}>Now showing</Txt>
          <Heading size={tablet ? 30 : 25}>{f.title}</Heading>
        </View>
        <FavoriteButton v={f} round />
      </View>
    </View>
  );
  if (tablet) {
    // The queue keeps its order, and marks the video on the big screen.
    const queue = [featured, ...library.videos.filter((v) => v.id !== featured.id)].slice(0, 6);
    if (!queue.includes(f)) queue[5] = f;
    const items = queue.map((v) => <QueueItem key={v.id} v={v} on={v.id === f.id} onPress={() => setChosen(v.id)} />);
    return (
      <>
        <Heading size={44} style={{ marginBottom: 20 }}>Let’s watch.</Heading>
        <View style={wide ? s.columns : { gap: 20 }}>
          {stage}
          {queue.length > 1 && (wide ? <View style={{ width: Math.min(360, content * 0.36), gap: 11 }}>{items}</View> : <Grid columns={rows} gap={14}>{items}</Grid>)}
        </View>
        <ContinueWatching library={library} />
      </>
    );
  }
  return (
    <>
      <Heading size={36} style={{ marginBottom: 18 }}>Let’s watch.</Heading>
      {stage}
      {next.length > 0 && (
        <View style={{ marginTop: 14 }}>
          <SectionHead title="Up next" action="View all" onAction={() => router.navigate("/browse")} />
          <View style={{ gap: 10, marginTop: 6 }}>
            {next.map((v) => <QueueItem key={v.id} v={v} onPress={() => setChosen(v.id)} />)}
          </View>
        </View>
      )}
      <ContinueWatching library={library} />
    </>
  );
}

const s = StyleSheet.create({
  columns: { flexDirection: "row", gap: 32 },
  playTablet: { width: 108, height: 108, borderRadius: 54 },
  center: { alignItems: "center", justifyContent: "center" },
  feature: { borderRadius: 22, borderWidth: 1, overflow: "hidden" },
  play: { width: 84, height: 84, borderRadius: 42, alignItems: "center", justifyContent: "center" },
  detail: { padding: 18, flexDirection: "row", alignItems: "center", gap: 14 },
  queue: { minHeight: 88, flexDirection: "row", alignItems: "center", gap: 14, padding: 10, borderRadius: 14 },
});
