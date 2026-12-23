import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { dateParts } from "@/lib/format";
import { useLayout } from "@/lib/layout";
import type { Video } from "@/lib/library";
import { useTheme } from "@/lib/theme";
import { FavoriteButton } from "../FavoriteButton";
import { openVideo, playVideo, videoLabel } from "../VideoRow";
import { Brand, Button, Cover, Heading, SectionHead, Txt } from "../ui";
import { ContinueWatching, type HomeProps } from "./shared";

function Story({ v }: { v: Video }) {
  const t = useTheme();
  const { tablet } = useLayout();
  const date = dateParts(v.createdAt);
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={videoLabel(v) + (date ? `, ${date.day} ${date.month} ${date.year}` : "")}
      onPress={() => openVideo(v.id)}
      style={({ pressed }) => [s.story, { borderTopColor: t.line, opacity: pressed ? 0.75 : 1 }]}
    >
      <View style={{ width: tablet ? 48 : 42 }}>
        <Heading size={tablet ? 30 : 27} color={t.accent}>{date?.day ?? "–"}</Heading>
        <Txt size={tablet ? 14 : 12} color={t.muted}>{date?.month}</Txt>
      </View>
      {/* flex-start measures text in whole pixels. Stretched, Android can round the width down when drawing and lose the last line. */}
      <View style={{ flex: 1, gap: 5, alignItems: "flex-start" }}>
        <Heading size={tablet ? 21 : 19} bold numberOfLines={2}>{v.title}</Heading>
        <Txt size={14} color={t.muted} numberOfLines={3}>{v.description || v.categoryName}</Txt>
      </View>
      <Cover url={v.coverUrl} duration={v.duration} style={tablet ? { width: 132, height: 82 } : { width: 104, height: 78 }} />
    </Pressable>
  );
}

/** Warm and editorial: a featured story, then a dated timeline. */
export function JournalHome({ library, featured: f }: HomeProps) {
  const t = useTheme();
  const stories = library.videos.filter((v) => v.id !== f.id).slice(0, 8);
  const { tablet, wide, content } = useLayout();
  const feature = (
    <>
      <Pressable accessibilityRole="link" accessibilityLabel={videoLabel(f)} onPress={() => openVideo(f.id)} style={!tablet && { marginTop: 20 }}>
        <Cover url={f.coverUrl} style={{ width: "100%", aspectRatio: 1.64 }} />
      </Pressable>
      {tablet && <Txt weight={600} color={t.accent} style={{ marginTop: 22 }}>The featured story</Txt>}
      <Heading size={!tablet ? 39 : content >= 900 || (!wide && content >= 600) ? 54 : 42} style={{ marginTop: tablet ? 6 : 18, marginBottom: tablet ? 12 : 8 }}>{f.title}</Heading>
      {!!f.description && <Txt size={tablet ? 18 : 16} line={1.5} style={tablet && { maxWidth: 620 }} numberOfLines={5}>{f.description}</Txt>}
      <View style={[s.actions, tablet && { width: 400 }]}>
        <Button grow icon="play" label={f.resumeAt ? "Resume" : "Play video"} onPress={() => playVideo(f.id)} />
        <FavoriteButton v={f} />
      </View>
    </>
  );
  const recent = stories.length > 0 && (
    <View style={!wide && { marginTop: 20 }}>
      <SectionHead title="Recent stories" action="All stories" onAction={() => router.navigate("/browse")} />
      {stories.map((v) => <Story key={v.id} v={v} />)}
    </View>
  );
  return (
    <>
      {!tablet && <Brand />}
      {wide ? (
        <View style={s.columns}>
          <View style={{ flex: 1.2 }}>{feature}</View>
          {recent && <View style={{ flex: 1 }}>{recent}</View>}
        </View>
      ) : (
        <>
          {feature}
          {recent}
        </>
      )}
      <ContinueWatching library={library} />
    </>
  );
}

const s = StyleSheet.create({
  columns: { flexDirection: "row", gap: 44 },
  actions: { flexDirection: "row", gap: 10, marginTop: 16 },
  story: { flexDirection: "row", gap: 12, paddingVertical: 16, borderTopWidth: 1 },
});
