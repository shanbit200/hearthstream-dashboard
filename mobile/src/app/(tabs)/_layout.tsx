import { router, Tabs } from "expo-router";
import { Icon } from "@/components/Icon";
import { Rail, TABS } from "@/components/Rail";
import { useLayout } from "@/lib/layout";
import { useTheme } from "@/lib/theme";

export default function TabLayout() {
  const t = useTheme();
  const { tablet } = useLayout();
  return (
    <Tabs
      tabBar={tablet ? ({ state }) => <Rail active={state.routes[state.index].name} onPick={(tab) => router.navigate(tab.href)} /> : undefined}
      screenOptions={{
        headerShown: false,
        tabBarPosition: tablet ? "left" : "bottom",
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
