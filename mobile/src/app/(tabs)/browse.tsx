import { useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { Icon } from "@/components/Icon";
import { LibraryScreen } from "@/components/Screen";
import { VideoCard } from "@/components/VideoRow";
import { Chips, Heading, Message } from "@/components/ui";
import { useTheme } from "@/lib/theme";

export default function Browse() {
  const t = useTheme();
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
            <Heading style={{ marginBottom: 16 }}>Browse</Heading>
            <View style={s.search}>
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
            {categories.length > 0 && <Chips items={[{ id: null, name: "All" }, ...categories]} active={category} onPick={setCategory} />}
            {shown.length ? (
              <View style={s.grid}>{shown.map((v) => <VideoCard key={v.id} v={v} />)}</View>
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
  search: { marginBottom: 14, justifyContent: "center" },
  searchIcon: { position: "absolute", left: 14, zIndex: 1 },
  input: { minHeight: 50, borderWidth: 1, paddingLeft: 46, paddingRight: 14, fontFamily: "Inter_400Regular", fontSize: 16 },
  grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 22, marginTop: 20 },
});
