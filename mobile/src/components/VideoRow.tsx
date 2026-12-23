import { router } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { clock, length } from "@/lib/format";
import { useLayout } from "@/lib/layout";
import type { Video } from "@/lib/library";
import { useTheme } from "@/lib/theme";
import { Cover, ProgressBar, Txt } from "./ui";

export const openVideo = (id: string) => router.push({ pathname: "/video/[id]", params: { id } });
export const playVideo = (id: string) => router.push({ pathname: "/player/[id]", params: { id } });

export const videoLabel = (v: Video) => [v.title, v.categoryName, length(v.duration)].filter(Boolean).join(", ");

export function timeLeft(v: Video): string {
  if (!v.resumeAt) return v.progress > 0 ? "Watched" : v.categoryName;
  // Work back from the saved percentage when the video's length isn't stored.
  const total = v.duration || (v.progress ? (v.resumeAt * 100) / v.progress : 0);
  return `${length(Math.max(1, total - v.resumeAt))} left`;
}

export function VideoRow({ v, history, cover = s.rowCover }: { v: Video; history?: boolean; cover?: { width: number; height: number } }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={videoLabel(v)} onPress={() => openVideo(v.id)} style={({ pressed }) => [s.row, pressed && s.pressed]}>
      <Cover url={v.coverUrl} duration={v.duration} style={cover} />
      <View style={s.rowText}>
        <Txt size={16} weight={600} line={1.3} numberOfLines={2}>{v.title}</Txt>
        <Txt size={13} color={t.muted}>{history ? timeLeft(v) : v.categoryName}</Txt>
        {history && v.resumeAt > 0 && <ProgressBar percent={v.progress} />}
      </View>
    </Pressable>
  );
}

/** Cover above title, sized by the grid it sits in. */
export function VideoCard({ v }: { v: Video }) {
  const t = useTheme();
  const { tablet } = useLayout();
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={videoLabel(v)} onPress={() => openVideo(v.id)} style={({ pressed }) => pressed && s.pressed}>
      <Cover url={v.coverUrl} duration={v.duration} style={{ width: "100%", aspectRatio: tablet ? 16 / 9 : 16 / 10 }} />
      <Txt size={tablet ? 16 : 15} weight={600} line={1.3} numberOfLines={2} style={{ marginTop: 8 }}>{v.title}</Txt>
      <Txt size={tablet ? 14 : 13} color={t.muted} style={{ marginTop: 3 }}>{v.categoryName}</Txt>
    </Pressable>
  );
}

/** Wide card with progress, for Continue watching. */
export function ResumeCard({ v }: { v: Video }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`${v.title}, ${timeLeft(v)}, watched to ${clock(v.resumeAt)}`}
      onPress={() => openVideo(v.id)}
      style={({ pressed }) => [s.resume, pressed && s.pressed]}
    >
      <Cover url={v.coverUrl} style={s.resumeCover} />
      <ProgressBar percent={v.progress} style={{ marginTop: 9 }} />
      <Txt weight={600} line={1.3} numberOfLines={1} style={{ marginTop: 9 }}>{v.title}</Txt>
      <Txt size={13} color={t.muted} style={{ marginTop: 2 }}>{timeLeft(v)}</Txt>
    </Pressable>
  );
}

/** Larger covers for rows on a tablet. */
export const ROW_COVER = { width: 148, height: 84 };
export const BIG_ROW_COVER = { width: 168, height: 94 };

const s = StyleSheet.create({
  pressed: { opacity: 0.75 },
  row: { flexDirection: "row", alignItems: "center", gap: 14 },
  rowCover: { width: 132, height: 76 },
  rowText: { flex: 1, gap: 5 },
  resume: { width: 214 },
  resumeCover: { width: 214, height: 120 },
});
