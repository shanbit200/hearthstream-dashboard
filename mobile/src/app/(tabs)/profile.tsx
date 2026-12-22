import { router } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useState } from "react";
import { Alert, Pressable, StyleSheet, View } from "react-native";
import { Icon, type IconName } from "@/components/Icon";
import { LibraryScreen } from "@/components/Screen";
import { Heading, SectionHead, Txt } from "@/components/ui";
import { API_URL } from "@/lib/config";
import { initials } from "@/lib/format";
import { useLibraryState } from "@/lib/library";
import { useSession } from "@/lib/session";
import { THEME_IDS, THEMES, useThemeChoice, type ThemeId } from "@/lib/theme";

function ThemeCard({ id }: { id: ThemeId }) {
  const { id: active, theme: t, choose } = useThemeChoice();
  const look = THEMES[id];
  const on = id === active;
  return (
    <Pressable accessibilityRole="radio" accessibilityLabel={`${look.name} theme`} accessibilityState={{ checked: on }} onPress={() => choose(id)} style={[s.theme, { backgroundColor: t.panel, borderColor: on ? t.accent : t.line }]}>
      <View style={[s.swatch, { backgroundColor: look.bg, borderColor: look.line }]}>
        <View style={{ width: "62%", height: 9, borderRadius: 3, backgroundColor: look.text }} />
        <View style={{ width: "36%", height: 13, borderRadius: 4, backgroundColor: look.accent }} />
      </View>
      <Txt weight={600}>{look.name}</Txt>
    </Pressable>
  );
}

function Item({ icon, label, onPress, danger, last, arrow }: { icon: IconName; label: string; onPress: () => void; danger?: boolean; last?: boolean; arrow?: boolean }) {
  const { theme: t } = useThemeChoice();
  const color = danger ? t.danger : t.text;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.item, !last && { borderBottomWidth: 1, borderBottomColor: t.line }, pressed && { backgroundColor: t.surface }]}>
      <Icon name={icon} color={color} size={22} />
      <Txt size={16} weight={500} color={color} style={{ flex: 1 }}>{label}</Txt>
      {arrow && <Icon name="next" color={t.muted} size={18} />}
    </Pressable>
  );
}

export default function Profile() {
  const { theme: t } = useThemeChoice();
  const { signOut } = useSession();
  const { deleteAccount } = useLibraryState();
  const [deleting, setDeleting] = useState(false);

  const confirmDelete = () =>
    Alert.alert("Delete your account?", "Your account, favorites and watch history will be permanently deleted. This can't be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete account",
        style: "destructive",
        onPress: async () => {
          setDeleting(true);
          try {
            await deleteAccount();
          } catch (e) {
            Alert.alert("Your account wasn't deleted", (e as Error).message);
          } finally {
            setDeleting(false);
          }
        },
      },
    ]);

  return (
    <LibraryScreen>
      {({ user }) => (
        <>
          <Heading style={{ marginBottom: 18 }}>Profile</Heading>
          <View style={s.person}>
            <View style={[s.avatar, { backgroundColor: t.accent }]}><Txt size={19} weight={700} color={t.onAccent}>{initials(user.name)}</Txt></View>
            <View style={{ flex: 1 }}>
              <Txt size={18} weight={600} numberOfLines={1}>{user.name}</Txt>
              <Txt size={14} color={t.muted} numberOfLines={1}>{user.email}</Txt>
            </View>
          </View>
          <SectionHead title="Theme" />
          <View style={s.themes} accessibilityRole="radiogroup">{THEME_IDS.map((id) => <ThemeCard key={id} id={id} />)}</View>
          <View style={[s.list, { backgroundColor: t.panel, borderColor: t.line }]}>
            <Item icon="clock" label="Watch history" arrow onPress={() => router.navigate({ pathname: "/my-list", params: { tab: "history" } })} />
            <Item icon="lock" label="Privacy policy" arrow onPress={() => void WebBrowser.openBrowserAsync(`${API_URL}/privacy`)} />
            <Item icon="out" label="Sign out" onPress={signOut} />
            <Item icon="trash" label={deleting ? "Deleting…" : "Delete account"} danger last onPress={deleting ? () => {} : confirmDelete} />
          </View>
        </>
      )}
    </LibraryScreen>
  );
}

const s = StyleSheet.create({
  person: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 22 },
  avatar: { width: 54, height: 54, borderRadius: 27, alignItems: "center", justifyContent: "center" },
  themes: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: 12, marginTop: 4, marginBottom: 26 },
  theme: { width: "48.3%", padding: 12, gap: 10, borderRadius: 10, borderWidth: 2 },
  swatch: { height: 58, borderRadius: 6, borderWidth: 1, padding: 9, justifyContent: "space-between" },
  list: { borderRadius: 10, borderWidth: 1, overflow: "hidden" },
  item: { minHeight: 54, flexDirection: "row", alignItems: "center", gap: 14, paddingHorizontal: 14 },
});
