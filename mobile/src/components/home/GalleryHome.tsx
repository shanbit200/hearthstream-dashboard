import { LinearGradient } from "expo-linear-gradient";
import { useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { clock } from "@/lib/format";
import { useLayout } from "@/lib/layout";
import type { Video } from "@/lib/library";
import { useTheme } from "@/lib/theme";
import { openVideo, videoLabel } from "../VideoRow";
import { Chips, Cover, Heading, Message, Txt } from "../ui";
import { ContinueWatching, type HomeProps } from "./shared";

const GAP = 10;

function Tile({ v, height, size = 15 }: { v: Video; height: number; size?: number }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={videoLabel(v)} onPress={() => openVideo(v.id)} style={({ pressed }) => ({ height, opacity: pressed ? 0.8 : 1 })}>
      <Cover url={v.coverUrl} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={["rgba(8,16,20,0)", "rgba(8,16,20,0.9)"]} locations={[0.3, 1]} style={[StyleSheet.absoluteFill, { borderRadius: t.radius }]} />
      <View style={s.caption}>
        <Txt size={size} weight={700} line={1.2} color="#ffffff" numberOfLines={2}>{v.title}</Txt>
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
          <Tile v={big} height={246} size={22} />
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

type Box = [x: number, y: number, w: number, h: number];

// Where each tile goes, by how many there are to place: [column, row, columns, rows].
const WIDE: Box[][] = [
  [[0, 0, 4, 2]],
  [[0, 0, 2, 2], [2, 0, 2, 2]],
  [[0, 0, 2, 2], [2, 0, 2, 1], [2, 1, 2, 1]],
  [[0, 0, 2, 2], [2, 0, 1, 2], [3, 0, 1, 1], [3, 1, 1, 1]],
  [[0, 0, 2, 2], [2, 0, 1, 2], [3, 0, 1, 1], [3, 1, 1, 1], [0, 2, 4, 1]],
  [[0, 0, 2, 2], [2, 0, 1, 2], [3, 0, 1, 1], [3, 1, 1, 1], [0, 2, 2, 1], [2, 2, 2, 1]],
];
const UPRIGHT: Box[][] = [
  [[0, 0, 2, 2]],
  [[0, 0, 2, 2], [0, 2, 2, 1]],
  [[0, 0, 2, 2], [0, 2, 1, 1], [1, 2, 1, 1]],
  [[0, 0, 2, 2], [0, 2, 1, 2], [1, 2, 1, 1], [1, 3, 1, 1]],
  [[0, 0, 2, 2], [0, 2, 1, 2], [1, 2, 1, 1], [1, 3, 1, 1], [0, 4, 2, 1]],
  [[0, 0, 2, 2], [0, 2, 1, 2], [1, 2, 1, 1], [1, 3, 1, 1], [0, 4, 1, 1], [1, 4, 1, 1]],
];

/** The tablet's wall: groups of six in a mosaic that fills the width. */
function Mosaic({ videos }: { videos: Video[] }) {
  const { wide, content } = useLayout();
  const gap = 16;
  const columns = wide ? 4 : 2;
  const column = (content - gap * (columns - 1)) / columns;
  const row = wide ? column * 0.78 : column * 0.6;
  const groups: Video[][] = [];
  for (let i = 0; i < videos.length; i += 6) groups.push(videos.slice(i, i + 6));
  return (
    <View style={{ gap }}>
      {groups.map((group) => {
        const boxes = (wide ? WIDE : UPRIGHT)[group.length - 1];
        const rows = Math.max(...boxes.map(([, y, , h]) => y + h));
        return (
          <View key={group[0].id} style={{ height: rows * (row + gap) - gap }}>
            {group.map((v, i) => {
              const [x, y, w, h] = boxes[i];
              const height = h * (row + gap) - gap;
              return (
                <View key={v.id} style={{ position: "absolute", left: x * (column + gap), top: y * (row + gap), width: w * (column + gap) - gap, height }}>
                  <Tile v={v} height={height} size={i === 0 ? 32 : w > 1 ? 24 : 19} />
                </View>
              );
            })}
          </View>
        );
      })}
    </View>
  );
}

/** Visual discovery: a wall of covers in mixed sizes. */
export function GalleryHome({ library, featured }: HomeProps) {
  const { tablet, wide } = useLayout();
  const [category, setCategory] = useState<string | null>(null);
  const ordered = [featured, ...library.videos.filter((v) => v.id !== featured.id)];
  const shown = category ? ordered.filter((v) => v.categoryId === category) : ordered;
  return (
    <>
      <View style={wide && s.top}>
        <Heading size={tablet ? 44 : 40} style={!wide && { marginBottom: 18 }}>{tablet ? "Explore your world." : "Explore\nyour world."}</Heading>
        <View style={wide && s.topChips}>
          <Chips inline={wide} items={[{ id: null, name: "All" }, ...library.categories]} active={category} onPick={setCategory} />
        </View>
      </View>
      <View style={{ height: tablet ? 24 : 16 }} />
      {shown.length ? tablet ? <Mosaic videos={shown} /> : <Wall videos={shown} /> : <Message title="No videos here yet" body="Choose another category." />}
      <ContinueWatching library={library} />
    </>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 32 },
  topChips: { flexShrink: 1 },
  caption: { position: "absolute", left: 13, right: 13, bottom: 12, gap: 3 },
  pair: { flexDirection: "row", gap: GAP },
});
