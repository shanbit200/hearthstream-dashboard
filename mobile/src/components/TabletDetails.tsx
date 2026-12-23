import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useLayout } from "@/lib/layout";
import type { Video } from "@/lib/library";
import { useTheme } from "@/lib/theme";
import { FavoriteButton } from "./FavoriteButton";
import { Grid } from "./Grid";
import { Icon } from "./Icon";
import { playVideo, VideoCard, VideoRow } from "./VideoRow";
import { Button, Cover, Heading, ProgressBar, SectionHead, Txt } from "./ui";

/** Video details with Up next beside the video, or below it when held upright. */
export function TabletDetails({ v, meta, next, onBack }: { v: Video; meta: string; next: Video[]; onBack: () => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { wide, gutter, content, cards } = useLayout();
  const aside = wide ? Math.min(340, content * 0.34) : 0;
  // On small tablets the buttons go under the title, so it keeps the full width.
  const stacked = content - (wide ? aside + 36 : 0) < 600;
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.bg }}
      contentContainerStyle={{ paddingTop: insets.top + 14, paddingLeft: gutter, paddingRight: gutter + insets.right, paddingBottom: insets.bottom + 32 }}
    >
      <Pressable accessibilityRole="button" onPress={onBack} style={s.back}>
        <Icon name="back" color={t.muted} size={22} />
        <Txt size={16} weight={600} color={t.muted}>Back</Txt>
      </Pressable>
      <View style={wide && s.columns}>
        <View style={wide && { flex: 1 }}>
          <Pressable accessibilityRole="button" accessibilityLabel={`${v.resumeAt ? "Resume" : "Play"} ${v.title}`} onPress={() => playVideo(v.id)}>
            <Cover url={v.coverUrl} style={{ width: "100%", aspectRatio: 16 / 9 }} />
            <View style={[StyleSheet.absoluteFill, s.center]}>
              <View style={[s.play, { backgroundColor: t.accent }]}><Icon name="play" color={t.onAccent} size={40} /></View>
            </View>
          </Pressable>
          {v.resumeAt > 0 && <ProgressBar percent={v.progress} style={{ marginTop: 10 }} />}
          <View style={[s.title, stacked && { flexDirection: "column", alignItems: "stretch", gap: 18 }]}>
            <View style={!stacked && { flex: 1 }}>
              <Heading size={40}>{v.title}</Heading>
              <Txt size={16} color={t.muted} style={{ marginTop: 8 }}>{meta}</Txt>
            </View>
            <View style={s.actions}>
              <Button grow icon="play" label={v.resumeAt ? "Resume" : "Play"} onPress={() => playVideo(v.id)} />
              <FavoriteButton v={v} />
            </View>
          </View>
          {!!v.description && <Txt size={18} line={1.55} style={{ marginTop: 16, maxWidth: 680 }}>{v.description}</Txt>}
        </View>
        {next.length > 0 && (wide ? (
          <View style={{ width: aside }}>
            <SectionHead title="Up next" />
            <View style={{ gap: 18, marginTop: 6 }}>{next.map((x) => <VideoRow key={x.id} v={x} />)}</View>
          </View>
        ) : (
          <View style={{ marginTop: 28, paddingTop: 12, borderTopWidth: 1, borderTopColor: t.line }}>
            <SectionHead title="Up next" />
            <View style={{ marginTop: 6 }}><Grid columns={cards} gap={24}>{next.map((x) => <VideoCard key={x.id} v={x} />)}</Grid></View>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  back: { alignSelf: "flex-start", minHeight: 48, marginBottom: 6, paddingRight: 12, flexDirection: "row", alignItems: "center", gap: 6 },
  columns: { flexDirection: "row", gap: 36 },
  center: { alignItems: "center", justifyContent: "center" },
  play: { width: 92, height: 92, borderRadius: 46, alignItems: "center", justifyContent: "center" },
  title: { flexDirection: "row", alignItems: "flex-start", gap: 28, marginTop: 20 },
  actions: { flexDirection: "row", gap: 12, width: 290 },
});
