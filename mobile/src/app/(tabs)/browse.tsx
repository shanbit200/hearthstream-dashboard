import { useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { Grid } from "@/components/Grid";
import { Icon } from "@/components/Icon";
import { LibraryScreen } from "@/components/Screen";
import { VideoCard } from "@/components/VideoRow";
import { Chips, Heading, Message } from "@/components/ui";
import { useLayout } from "@/lib/layout";
import { useTheme } from "@/lib/theme";

export default function Browse() {
  const t = useTheme();
  const { tablet, wide, bigCards } = useLayout();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  return (
    <LibraryScreen>
      {({ videos, categories }) => {
        const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
        const shown = videos.filter((v) => {
          const text = `${v.title} ${v.description} ${v.categoryName}`.toLowerCase();
          return (!category || v.categoryId === category) && words.every((w) => text.includes(w));
        });
        return (
          <>
            <View style={wide && s.top}>
              <Heading size={tablet ? 44 : 34} style={!wide && { marginBottom: 16 }}>Browse</Heading>
              <View style={[s.search, wide ? { flex: 1 } : { marginBottom: 14 }]}>
                <View style={s.searchIcon} pointerEvents="none"><Icon name="search" color={t.muted} size={22} /></View>
                <TextInput
                  accessibilityLabel="Search your videos"
                  placeholder="Search your videos"
                  placeholderTextColor={t.muted}
                  value={query}
                  onChangeText={setQuery}
                  returnKeyType="search"
                  clearButtonMode="while-editing"
                  autoCorrect={false}
                  style={[s.input, { color: t.text, backgroundColor: t.panel, borderColor: t.field, borderRadius: t.radius }]}
                />
              </View>
            </View>
            {categories.length > 0 && <Chips items={[{ id: null, name: "All" }, ...categories]} active={category} onPick={setCategory} />}
            {shown.length ? (
              <View style={{ marginTop: tablet ? 26 : 20 }}>
                <Grid columns={tablet ? bigCards : 2} gap={tablet ? 26 : 14} rowGap={tablet ? 28 : 22}>{shown.map((v) => <VideoCard key={v.id} v={v} />)}</Grid>
              </View>
            ) : (
              <Message title="No videos found" body="Try another word or category." />
            )}
          </>
        );
      }}
    </LibraryScreen>
  );
}

const s = StyleSheet.create({
  top: { flexDirection: "row", alignItems: "center", gap: 40, marginBottom: 20 },
  search: { justifyContent: "center" },
  searchIcon: { position: "absolute", left: 14, zIndex: 1 },
  input: { minHeight: 50, borderWidth: 1, paddingLeft: 46, paddingRight: 14, fontFamily: "Inter_400Regular", fontSize: 16 },
});
