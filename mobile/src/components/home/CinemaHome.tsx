import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { length } from "@/lib/format";
import { useLayout } from "@/lib/layout";
import { useTheme } from "@/lib/theme";
import { FavoriteButton } from "../FavoriteButton";
import { Grid } from "../Grid";
import { VideoCard, VideoRow, playVideo } from "../VideoRow";
import { Brand, Button, Cover, Heading, SectionHead, Txt } from "../ui";
import { ContinueWatching, type HomeProps } from "./shared";

/** Dark and cinematic: a full-width featured video, then the library. */
export function CinemaHome({ library, featured: f }: HomeProps) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { tablet, wide, height, gutter, content, cards } = useLayout();
  const latest = library.videos.filter((v) => v.id !== f.id).slice(0, tablet ? cards * (wide ? 2 : 3) : 6);
  // Leaves room below for Continue watching and the newest videos.
  const heroHeight = tablet ? Math.max(330, Math.min(height * 0.43, 600)) : 500;
  const titleSize = tablet && content >= 600 ? 56 : 44;
  return (
    <>
      <View style={[s.hero, { minHeight: heroHeight, marginLeft: -gutter, marginRight: -gutter - (tablet ? insets.right : 0), paddingHorizontal: gutter, paddingTop: insets.top + 12 }, tablet && s.heroTablet]}>
        <Cover url={f.coverUrl} radius={0} style={StyleSheet.absoluteFill} />
        <LinearGradient
          colors={["rgba(16,14,14,0.72)", "rgba(16,14,14,0)", "rgba(16,14,14,0.45)", "rgba(16,14,14,0.92)", t.bg]}
          locations={[0, 0.26, 0.44, 0.74, 1]}
          style={StyleSheet.absoluteFill}
        />
        {!tablet && <Brand color="#ffffff" />}
        <View style={[{ gap: 12 }, tablet && { maxWidth: 640 }]}>
          <Txt size={tablet ? 15 : 13} weight={600} color={t.accent}>Featured</Txt>
          <Heading size={titleSize} numberOfLines={tablet ? 2 : 3} style={{ lineHeight: Math.round(titleSize * 1.05) }}>{f.title}</Heading>
          <Txt size={tablet ? 17 : 15} numberOfLines={tablet ? 2 : 3} color="#e2d6cd">
            {[f.categoryName, length(f.duration)].filter(Boolean).join(", ")}
            {f.description ? `. ${f.description}` : ""}
          </Txt>
          <View style={[s.actions, tablet && { width: 380 }]}>
            <Button grow icon="play" label={f.resumeAt ? "Resume" : "Play"} onPress={() => playVideo(f.id)} />
            <FavoriteButton v={f} />
          </View>
        </View>
      </View>
      <ContinueWatching library={library} />
      {latest.length > 0 && (
        <View style={{ marginTop: 20 }}>
          <SectionHead title="Fresh from your vault" action="See all" onAction={() => router.navigate("/browse")} />
          {tablet ? (
            <View style={{ marginTop: 4 }}><Grid columns={cards}>{latest.map((v) => <VideoCard key={v.id} v={v} />)}</Grid></View>
          ) : (
            <View style={{ gap: 16, marginTop: 6 }}>{latest.map((v) => <VideoRow key={v.id} v={v} />)}</View>
          )}
        </View>
      )}
    </>
  );
}

const s = StyleSheet.create({
  hero: { paddingBottom: 16, justifyContent: "space-between", gap: 90 },
  heroTablet: { justifyContent: "flex-end", paddingBottom: 18 },
  actions: { flexDirection: "row", gap: 10, marginTop: 4 },
});
