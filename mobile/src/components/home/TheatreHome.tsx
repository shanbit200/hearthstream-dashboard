import { router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { clock } from "@/lib/format";
import { useTheme } from "@/lib/theme";
import { FavoriteButton } from "../FavoriteButton";
import { Icon } from "../Icon";
import { playVideo, videoLabel } from "../VideoRow";
import { Cover, Heading, SectionHead, Txt } from "../ui";
import { ContinueWatching, type HomeProps } from "./shared";

/** Comfort viewing: one big screen, with a queue that changes what's on it. */
export function TheatreHome({ library, featured }: HomeProps) {
  const t = useTheme();
  const [chosen, setChosen] = useState<string | null>(null);
  const f = library.videos.find((v) => v.id === chosen) ?? featured;
  const next = library.videos.filter((v) => v.id !== f.id).slice(0, 5);
  return (
    <>
      <Heading size={36} style={{ marginBottom: 18 }}>Let’s watch.</Heading>
      <View style={[s.feature, { backgroundColor: t.panel, borderColor: t.line }]}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Play ${f.title}`} onPress={() => playVideo(f.id)}>
          <Cover url={f.coverUrl} radius={0} style={{ width: "100%", aspectRatio: 1.63 }} />
          <View style={[StyleSheet.absoluteFill, s.center]}>
            <View style={[s.play, { backgroundColor: t.accent }]}><Icon name="play" color={t.onAccent} size={38} /></View>
          </View>
        </Pressable>
        <View style={s.detail}>
          <View style={{ flex: 1, gap: 4 }}>
            <Txt size={14} weight={600} color={t.accent}>Now showing</Txt>
            <Heading size={25}>{f.title}</Heading>
          </View>
          <FavoriteButton v={f} round />
        </View>
      </View>
      {next.length > 0 && (
        <View style={{ marginTop: 14 }}>
          <SectionHead title="Up next" action="View all" onAction={() => router.navigate("/browse")} />
          <View style={{ gap: 10, marginTop: 6 }}>
            {next.map((v) => (
              <Pressable
                key={v.id}
                accessibilityRole="button"
                accessibilityLabel={videoLabel(v)}
                accessibilityHint="Puts this video on the big screen"
                onPress={() => setChosen(v.id)}
                style={({ pressed }) => [s.queue, { backgroundColor: t.surface, opacity: pressed ? 0.75 : 1 }]}
              >
                <Cover url={v.coverUrl} radius={9} style={{ width: 116, height: 68 }} />
                <View style={{ flex: 1, gap: 4 }}>
                  <Txt size={17} weight={600} line={1.25} numberOfLines={2}>{v.title}</Txt>
                  <Txt size={14} color={t.muted}>{v.duration ? clock(v.duration) : v.categoryName}</Txt>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      )}
      <ContinueWatching library={library} />
    </>
  );
}

const s = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
  feature: { borderRadius: 22, borderWidth: 1, overflow: "hidden" },
  play: { width: 84, height: 84, borderRadius: 42, alignItems: "center", justifyContent: "center" },
  detail: { padding: 18, flexDirection: "row", alignItems: "center", gap: 14 },
  queue: { minHeight: 88, flexDirection: "row", alignItems: "center", gap: 14, padding: 10, borderRadius: 14 },
});
