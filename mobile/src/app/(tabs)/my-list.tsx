import { router, useLocalSearchParams } from "expo-router";
import { Pressable, StyleSheet, View } from "react-native";
import { LibraryScreen } from "@/components/Screen";
import { VideoRow } from "@/components/VideoRow";
import { Heading, Message, Txt } from "@/components/ui";
import { useTheme } from "@/lib/theme";

const TABS = [{ id: "favorites", name: "Favorites" }, { id: "history", name: "Watch history" }] as const;

export default function MyList() {
  const t = useTheme();
  const history = useLocalSearchParams<{ tab?: string }>().tab === "history";
  return (
    <LibraryScreen>
      {({ videos }) => {
        const shown = history
          ? videos.filter((v) => v.lastWatched).sort((a, b) => b.lastWatched!.localeCompare(a.lastWatched!))
          : videos.filter((v) => v.favorite);
        return (
          <>
            <Heading style={{ marginBottom: 16 }}>My list</Heading>
            <View style={[s.tabs, { backgroundColor: t.panel, borderColor: t.line }]}>
              {TABS.map(({ id, name }) => {
                const on = (id === "history") === history;
                return (
                  <Pressable key={id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => router.setParams({ tab: id })} style={[s.tab, on && { backgroundColor: t.line }]}>
                    <Txt weight={600} color={on ? t.text : t.muted}>{name}</Txt>
                  </Pressable>
                );
              })}
            </View>
            {shown.length ? (
              <View style={{ gap: 18 }}>{shown.map((v) => <VideoRow key={v.id} v={v} history={history} />)}</View>
            ) : history ? (
              <Message title="Nothing watched yet" body="Videos you play will show up here." />
            ) : (
              <Message title="No favorites yet" body="Tap My list on a video to keep it here." />
            )}
          </>
        );
      }}
    </LibraryScreen>
  );
}

const s = StyleSheet.create({
  tabs: { flexDirection: "row", gap: 4, padding: 4, borderWidth: 1, borderRadius: 10, marginBottom: 22 },
  tab: { flex: 1, minHeight: 44, borderRadius: 7, alignItems: "center", justifyContent: "center" },
});
