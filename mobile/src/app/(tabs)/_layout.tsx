import { Tabs } from "expo-router";
import { Icon, type IconName } from "@/components/Icon";
import { useTheme } from "@/lib/theme";

const TABS: { name: string; title: string; icon: IconName }[] = [
  { name: "index", title: "Home", icon: "home" },
  { name: "browse", title: "Browse", icon: "search" },
  { name: "my-list", title: "My list", icon: "heart" },
  { name: "profile", title: "Profile", icon: "user" },
];

export default function TabLayout() {
  const t = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: t.accent,
        tabBarInactiveTintColor: t.muted,
        tabBarHideOnKeyboard: true,
        tabBarLabelStyle: { fontFamily: "Inter_600SemiBold", fontSize: 12 },
        tabBarStyle: { backgroundColor: t.panel, borderTopColor: t.line, borderTopWidth: 1, elevation: 0 },
        sceneStyle: { backgroundColor: t.bg },
      }}
    >
      {TABS.map(({ name, title, icon }) => (
        <Tabs.Screen key={name} name={name} options={{ title, tabBarIcon: ({ color }) => <Icon name={icon} color={String(color)} /> }} />
      ))}
    </Tabs>
  );
}
