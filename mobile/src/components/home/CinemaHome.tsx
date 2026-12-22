import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { length } from "@/lib/format";
import { useTheme } from "@/lib/theme";
import { FavoriteButton } from "../FavoriteButton";
import { VideoRow, playVideo } from "../VideoRow";
import { Brand, Button, Cover, Heading, SectionHead, Txt } from "../ui";
import { ContinueWatching, type HomeProps } from "./shared";

/** Dark and cinematic: a full-width featured video, then the library. */
export function CinemaHome({ library, featured: f }: HomeProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const latest = library.videos.filter((v) => v.id !== f.id).slice(0, 6);
  return (
    <>
      <View style={[s.hero, { paddingTop: insets.top + 12 }]}>
        <Cover url={f.coverUrl} radius={0} style={StyleSheet.absoluteFill} />
        <LinearGradient
          colors={["rgba(16,14,14,0.72)", "rgba(16,14,14,0)", "rgba(16,14,14,0.45)", "rgba(16,14,14,0.92)", t.bg]}
          locations={[0, 0.26, 0.44, 0.74, 1]}
          style={StyleSheet.absoluteFill}
        />
        <Brand color="#ffffff" />
        <View style={{ gap: 12 }}>
          <Txt size={13} weight={600} color={t.accent}>Featured</Txt>
          <Heading size={44} numberOfLines={3} style={{ lineHeight: 46 }}>{f.title}</Heading>
          <Txt numberOfLines={3} color="#e2d6cd">
            {[f.categoryName, length(f.duration)].filter(Boolean).join(", ")}
            {f.description ? `. ${f.description}` : ""}
          </Txt>
          <View style={s.actions}>
            <Button grow icon="play" label={f.resumeAt ? "Resume" : "Play"} onPress={() => playVideo(f.id)} />
            <FavoriteButton v={f} />
          </View>
        </View>
      </View>
      <ContinueWatching library={library} />
      {latest.length > 0 && (
        <View style={{ marginTop: 20 }}>
          <SectionHead title="Fresh from your vault" action="See all" onAction={() => router.navigate("/browse")} />
          <View style={{ gap: 16, marginTop: 6 }}>{latest.map((v) => <VideoRow key={v.id} v={v} />)}</View>
        </View>
      )}
    </>
  );
}

const s = StyleSheet.create({
  hero: { minHeight: 500, marginHorizontal: -20, paddingHorizontal: 20, paddingBottom: 16, justifyContent: "space-between", gap: 90 },
  actions: { flexDirection: "row", gap: 10, marginTop: 4 },
});
