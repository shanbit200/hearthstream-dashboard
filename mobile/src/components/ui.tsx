import { Image } from "expo-image";
import type { ReactNode } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type TextProps, type TextStyle, type ViewStyle } from "react-native";
import { clock } from "@/lib/format";
import { API_URL } from "@/lib/config";
import { useLayout } from "@/lib/layout";
import { useTheme } from "@/lib/theme";
import { Icon, type IconName } from "./Icon";

const FONT = { 400: "Inter_400Regular", 500: "Inter_500Medium", 600: "Inter_600SemiBold", 700: "Inter_700Bold" } as const;

type TxtProps = TextProps & { size?: number; weight?: keyof typeof FONT; color?: string; line?: number };

export function Txt({ size = 15, weight = 400, color, line, style, ...rest }: TxtProps) {
  const t = useTheme();
  return <Text {...rest} style={[{ fontFamily: FONT[weight], fontSize: size, lineHeight: Math.round(size * (line ?? 1.4)), color: color ?? t.text }, style]} />;
}

/** Headings use the theme's display face: serif in Cinema and Journal. */
export function Heading({ size = 34, bold, color, style, ...rest }: TextProps & { size?: number; bold?: boolean; color?: string }) {
  const t = useTheme();
  return (
    <Text
      accessibilityRole="header"
      {...rest}
      style={[{ fontFamily: bold ? t.head.bold : t.head.regular, fontSize: size, lineHeight: Math.round(size * 1.12), letterSpacing: size * t.head.tracking, color: color ?? t.text }, style]}
    />
  );
}

export function SectionHead({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const t = useTheme();
  const { tablet } = useLayout();
  return (
    <View style={s.sectionHead}>
      <Heading size={tablet ? 23 : 21} bold style={{ flexShrink: 1 }}>{title}</Heading>
      {action && (
        <Pressable accessibilityRole="link" onPress={onAction} style={s.sectionAction}>
          <Txt size={tablet ? 15 : 14} weight={600} color={t.accent}>{action}</Txt>
        </Pressable>
      )}
    </View>
  );
}

export function Button({ label, icon, iconFilled, onPress, quiet, busy, grow, selected }: {
  label: string; icon?: IconName; iconFilled?: boolean; onPress: () => void; quiet?: boolean; busy?: boolean; grow?: boolean; selected?: boolean;
}) {
  const t = useTheme();
  const color = quiet ? t.text : t.onAccent;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ busy, disabled: busy, selected }}
      disabled={busy}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        { borderRadius: t.radius, backgroundColor: quiet ? t.surface : t.accent, borderColor: quiet ? t.line : t.accent, opacity: pressed ? 0.8 : 1 },
        grow && { flex: 1 },
      ]}
    >
      {busy ? <ActivityIndicator color={color} /> : (
        <>
          {icon && <Icon name={icon} color={color} size={20} filled={iconFilled} />}
          <Txt size={16} weight={600} color={color}>{label}</Txt>
        </>
      )}
    </Pressable>
  );
}

/** A video cover. Falls back to a plain panel with a play mark. */
export function Cover({ url, style, radius, duration }: { url: string | null; style?: StyleProp<ViewStyle>; radius?: number; duration?: number | null }) {
  const t = useTheme();
  // The website's local mode serves uploaded covers only to signed-in requests.
  const headers = url?.startsWith(`${API_URL}/api/media/`) ? { Authorization: "Bearer local-viewer" } : undefined;
  return (
    <View style={[{ overflow: "hidden", borderRadius: radius ?? t.radius, backgroundColor: t.surface, alignItems: "center", justifyContent: "center" }, style]}>
      <Icon name="play" color={t.muted} />
      {url && <Image source={{ uri: url, headers }} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} accessible={false} />}
      {duration ? (
        <View style={s.duration}>
          <Text style={s.durationText}>{clock(duration)}</Text>
        </View>
      ) : null}
    </View>
  );
}

export function ProgressBar({ percent, style }: { percent: number; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return (
    <View style={[{ height: 4, borderRadius: 2, backgroundColor: t.line, overflow: "hidden" }, style]}>
      <View style={{ width: `${percent}%`, height: "100%", backgroundColor: t.accent }} />
    </View>
  );
}

/** `inline` keeps the row inside its container instead of running to the screen edges. */
export function Chips({ items, active, onPick, inline }: { items: { id: string | null; name: string }[]; active: string | null; onPick: (id: string | null) => void; inline?: boolean }) {
  const t = useTheme();
  const { gutter } = useLayout();
  const bleed = inline ? 0 : gutter;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginHorizontal: -bleed }} contentContainerStyle={{ gap: 8, paddingHorizontal: bleed }} keyboardShouldPersistTaps="handled">
      {items.map((c) => {
        const on = c.id === active;
        return (
          <Pressable
            key={c.id ?? "all"}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => onPick(c.id)}
            style={[s.chip, { backgroundColor: on ? t.accent : t.surface, borderColor: on ? t.accent : t.line }]}
          >
            <Txt size={14} weight={600} color={on ? t.onAccent : t.text}>{c.name}</Txt>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

export function Message({ title, body, children }: { title: string; body?: string; children?: ReactNode }) {
  const t = useTheme();
  return (
    <View style={s.message}>
      <Txt size={18} weight={600} style={s.center}>{title}</Txt>
      {body && <Txt color={t.muted} style={s.center}>{body}</Txt>}
      {children && <View style={{ marginTop: 14 }}>{children}</View>}
    </View>
  );
}

export function Brand({ color }: { color?: string }) {
  const t = useTheme();
  const text: TextStyle = { letterSpacing: -0.4 };
  return (
    <View style={s.brand} accessible accessibilityLabel="HearthStream">
      <View style={[s.logo, { backgroundColor: t.accent }]}><Icon name="play" color={t.onAccent} size={18} /></View>
      <Txt size={18} weight={700} color={color} style={text}>
        Hearth<Txt size={18} weight={700} color={color ?? t.accent} style={text}>Stream</Txt>
      </Txt>
    </View>
  );
}

const s = StyleSheet.create({
  sectionHead: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", minHeight: 48, gap: 12 },
  sectionAction: { minHeight: 48, justifyContent: "center", paddingLeft: 12 },
  button: { minHeight: 50, paddingHorizontal: 18, borderWidth: 1, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  duration: { position: "absolute", right: 6, bottom: 6, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, backgroundColor: "rgba(0,0,0,0.78)" },
  durationText: { color: "#fff", fontFamily: FONT[600], fontSize: 12 },
  chip: { minHeight: 44, paddingHorizontal: 16, borderRadius: 22, borderWidth: 1, justifyContent: "center" },
  message: { alignItems: "center", paddingVertical: 48, paddingHorizontal: 24, gap: 6 },
  center: { textAlign: "center" },
  brand: { flexDirection: "row", alignItems: "center", gap: 10 },
  logo: { width: 34, height: 34, borderRadius: 10, alignItems: "center", justifyContent: "center" },
});
