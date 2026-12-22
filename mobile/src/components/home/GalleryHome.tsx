import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { clock } from "@/lib/format";
import type { Video } from "@/lib/library";
import { useTheme } from "@/lib/theme";
import { openVideo, videoLabel } from "../VideoRow";
import { Chips, Cover, Heading, Message, Txt } from "../ui";
import { ContinueWatching, type HomeProps } from "./shared";

const GAP = 10;

function Tile({ v, height, big }: { v: Video; height: number; big?: boolean }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={videoLabel(v)} onPress={() => openVideo(v.id)} style={({ pressed }) => ({ height, opacity: pressed ? 0.8 : 1 })}>
      <Cover url={v.coverUrl} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={["rgba(8,16,20,0)", "rgba(8,16,20,0.9)"]} locations={[0.3, 1]} style={[StyleSheet.absoluteFill, { borderRadius: t.radius }]} />
      <View style={s.caption}>
        <Txt size={big ? 22 : 15} weight={700} line={1.2} color="#ffffff" numberOfLines={2}>{v.title}</Txt>
        <Txt size={13} color="#d3e2e2" numberOfLines={1}>{[v.categoryName, v.duration ? clock(v.duration) : ""].filter(Boolean).join(", ")}</Txt>
      </View>
    </Pressable>
  );
}

/** Repeats a pattern: one big tile, a tall one beside two small, one wide. */
function Wall({ videos }: { videos: Video[] }) {
  const groups: Video[][] = [];
  for (let i = 0; i < videos.length; i += 5) groups.push(videos.slice(i, i + 5));
  return (
    <View style={{ gap: GAP }}>
      {groups.map(([big, tall, a, b, wide]) => (
        <View key={big.id} style={{ gap: GAP }}>
          <Tile v={big} height={246} big />
          {tall && (
            <View style={s.pair}>
              <View style={{ flex: 1 }}><Tile v={tall} height={a ? 246 : 160} /></View>
              {a && (
                <View style={{ flex: 1, gap: GAP }}>
                  <Tile v={a} height={b ? 118 : 246} />
                  {b && <Tile v={b} height={118} />}
                </View>
              )}
            </View>
          )}
          {wide && <Tile v={wide} height={130} />}
        </View>
      ))}
    </View>
  );
}

/** Visual discovery: a wall of covers in mixed sizes. */
export function GalleryHome({ library, featured }: HomeProps) {
  const [category, setCategory] = useState<string | null>(null);
  const ordered = [featured, ...library.videos.filter((v) => v.id !== featured.id)];
  const shown = category ? ordered.filter((v) => v.categoryId === category) : ordered;
  return (
    <>
      <Heading size={40} style={{ marginBottom: 18 }}>{"Explore\nyour world."}</Heading>
      <Chips items={[{ id: null, name: "All" }, ...library.categories]} active={category} onPick={setCategory} />
      <View style={{ height: 16 }} />
      {shown.length ? <Wall videos={shown} /> : <Message title="No videos here yet" body="Choose another category." />}
      <ContinueWatching library={library} />
    </>
  );
}

const s = StyleSheet.create({
  caption: { position: "absolute", left: 13, right: 13, bottom: 12, gap: 3 },
  pair: { flexDirection: "row", gap: GAP },
});
