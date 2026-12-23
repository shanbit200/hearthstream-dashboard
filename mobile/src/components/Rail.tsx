import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { RAIL_WIDTH } from "@/lib/layout";
import { useTheme } from "@/lib/theme";
import { Icon, type IconName } from "./Icon";
import { Txt } from "./ui";

export const TABS = [
  { name: "index", href: "/", title: "Home", icon: "home" },
  { name: "browse", href: "/browse", title: "Browse", icon: "search" },
  { name: "my-list", href: "/my-list", title: "My list", icon: "heart" },
  { name: "profile", href: "/profile", title: "Profile", icon: "user" },
] as const satisfies readonly { name: string; href: string; title: string; icon: IconName }[];

export type Tab = (typeof TABS)[number];

/** The tablet's side navigation, in place of the tab bar. */
export function Rail({ active, onPick }: { active?: string; onPick: (tab: Tab) => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ width: RAIL_WIDTH + insets.left, paddingLeft: insets.left, backgroundColor: t.panel, borderRightWidth: 1, borderRightColor: t.line }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[s.list, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 16 }]}>
        <View style={[s.logo, { backgroundColor: t.accent }]} accessible accessibilityLabel="HearthStream">
          <Icon name="play" color={t.onAccent} size={25} />
        </View>
        {TABS.map((tab) => {
          const on = tab.name === active;
          const color = on ? t.accent : t.muted;
          return (
            <Pressable
              key={tab.name}
              accessibilityRole="tab"
              accessibilityLabel={tab.title}
              accessibilityState={{ selected: on }}
              onPress={() => onPick(tab)}
              style={({ pressed }) => [s.item, (on || pressed) && { backgroundColor: t.surface }]}
            >
              <Icon name={tab.icon} color={color} size={26} />
              <Txt size={13} weight={600} color={color}>{tab.title}</Txt>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  list: { alignItems: "center", gap: 8 },
  logo: { width: 48, height: 48, borderRadius: 13, marginBottom: 20, alignItems: "center", justifyContent: "center" },
  item: { width: 80, minHeight: 68, borderRadius: 14, alignItems: "center", justifyContent: "center", gap: 4 },
});
