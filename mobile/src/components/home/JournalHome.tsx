import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { dateParts } from "@/lib/format";
import type { Video } from "@/lib/library";
import { useTheme } from "@/lib/theme";
import { FavoriteButton } from "../FavoriteButton";
import { openVideo, playVideo, videoLabel } from "../VideoRow";
import { Brand, Button, Cover, Heading, SectionHead, Txt } from "../ui";
import { ContinueWatching, type HomeProps } from "./shared";

function Story({ v }: { v: Video }) {
  const t = useTheme();
  const date = dateParts(v.createdAt);
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={videoLabel(v) + (date ? `, ${date.day} ${date.month} ${date.year}` : "")}
      onPress={() => openVideo(v.id)}
      style={({ pressed }) => [s.story, { borderTopColor: t.line, opacity: pressed ? 0.75 : 1 }]}
    >
      <View style={{ width: 42 }}>
        <Heading size={27} color={t.accent}>{date?.day ?? "–"}</Heading>
        <Txt size={12} color={t.muted}>{date?.month}</Txt>
      </View>
      <View style={{ flex: 1, gap: 5 }}>
        <Heading size={19} bold numberOfLines={2}>{v.title}</Heading>
        <Txt size={14} color={t.muted} numberOfLines={3}>{v.description || v.categoryName}</Txt>
      </View>
      <Cover url={v.coverUrl} duration={v.duration} style={{ width: 104, height: 78 }} />
    </Pressable>
  );
}

/** Warm and editorial: a featured story, then a dated timeline. */
export function JournalHome({ library, featured: f }: HomeProps) {
  const stories = library.videos.filter((v) => v.id !== f.id).slice(0, 8);
  return (
    <>
      <Brand />
      <Pressable accessibilityRole="link" accessibilityLabel={videoLabel(f)} onPress={() => openVideo(f.id)} style={{ marginTop: 20 }}>
        <Cover url={f.coverUrl} style={{ width: "100%", aspectRatio: 1.64 }} />
      </Pressable>
      <Heading size={39} style={{ marginTop: 18, marginBottom: 8 }}>{f.title}</Heading>
      {!!f.description && <Txt size={16} line={1.5} numberOfLines={5}>{f.description}</Txt>}
      <View style={s.actions}>
        <Button grow icon="play" label={f.resumeAt ? "Resume" : "Play video"} onPress={() => playVideo(f.id)} />
        <FavoriteButton v={f} />
      </View>
      {stories.length > 0 && (
        <View style={{ marginTop: 20 }}>
          <SectionHead title="Recent stories" action="All stories" onAction={() => router.navigate("/browse")} />
          {stories.map((v) => <Story key={v.id} v={v} />)}
        </View>
      )}
      <ContinueWatching library={library} />
    </>
  );
}

const s = StyleSheet.create({
  actions: { flexDirection: "row", gap: 10, marginTop: 16 },
  story: { flexDirection: "row", gap: 12, paddingVertical: 16, borderTopWidth: 1 },
});
