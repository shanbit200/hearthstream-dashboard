import { Alert, Pressable, StyleSheet } from "react-native";
import { useLibraryState, type Video } from "@/lib/library";
import { useTheme } from "@/lib/theme";
import { Icon } from "./Icon";
import { Button } from "./ui";

/** Adds to or removes from My list. `round` is the icon-only version. */
export function FavoriteButton({ v, round }: { v: Video; round?: boolean }) {
  const t = useTheme();
  const { setFavorite } = useLibraryState();
  const toggle = () => setFavorite(v.id, !v.favorite).catch((e: Error) => Alert.alert("My list wasn't updated", e.message));

  if (!round) return <Button grow quiet selected={v.favorite} icon="heart" iconFilled={v.favorite} label={v.favorite ? "Saved" : "My list"} onPress={toggle} />;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={v.favorite ? "Remove from My list" : "Add to My list"}
      accessibilityState={{ selected: v.favorite }}
      onPress={toggle}
      style={[s.round, { backgroundColor: t.surface, borderColor: t.line }]}
    >
      <Icon name="heart" color={v.favorite ? t.accent : t.text} filled={v.favorite} size={26} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  round: { width: 54, height: 54, borderRadius: 27, borderWidth: 1, alignItems: "center", justifyContent: "center" },
});
