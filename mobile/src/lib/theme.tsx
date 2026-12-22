import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, use, useEffect, useMemo, useState, type PropsWithChildren } from "react";

const serif = { regular: "Gelasio_500Medium", bold: "Gelasio_600SemiBold", tracking: -0.02 };
const sans = { regular: "Inter_700Bold", bold: "Inter_700Bold", tracking: -0.035 };

/** The website's four themes (src/app/globals.css), tuned for phone screens. */
export const THEMES = {
  cinema: { name: "Cinema", dark: true, bg: "#100e0e", panel: "#1b1716", surface: "#26201e", line: "#372d29", field: "#7d6a61", text: "#faf4ec", muted: "#baa8a0", accent: "#f5a86d", onAccent: "#291b11", danger: "#ff9f97", radius: 6, head: serif },
  journal: { name: "Journal", dark: false, bg: "#f5f0e9", panel: "#fdfaf4", surface: "#e8e0d6", line: "#ddd4c6", field: "#8b8271", text: "#272821", muted: "#626457", accent: "#8f4e2f", onAccent: "#fffaf2", danger: "#a43d31", radius: 4, head: serif },
  gallery: { name: "Gallery", dark: true, bg: "#10191e", panel: "#17242b", surface: "#203139", line: "#31454d", field: "#64808a", text: "#eaf3f2", muted: "#9bb6b8", accent: "#55e0ce", onAccent: "#0b2522", danger: "#ff9f97", radius: 14, head: sans },
  theatre: { name: "Theatre", dark: true, bg: "#111321", panel: "#1a1e31", surface: "#252941", line: "#363c58", field: "#737a9f", text: "#f0efff", muted: "#a6a9c7", accent: "#b9a6ff", onAccent: "#1c1440", danger: "#ff9f97", radius: 18, head: sans },
} as const;

export type ThemeId = keyof typeof THEMES;
export type Theme = (typeof THEMES)[ThemeId];
export const THEME_IDS = Object.keys(THEMES) as ThemeId[];

const KEY = "hs_theme";
const Context = createContext<{ id: ThemeId; theme: Theme; ready: boolean; choose(id: ThemeId): void } | null>(null);

export function ThemeProvider({ children }: PropsWithChildren) {
  const [id, setId] = useState<ThemeId>("cinema");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((v) => v && v in THEMES && setId(v as ThemeId))
      .finally(() => setReady(true));
  }, []);

  const value = useMemo(
    () => ({
      id,
      theme: THEMES[id],
      ready,
      choose(next: ThemeId) {
        setId(next);
        void AsyncStorage.setItem(KEY, next);
      },
    }),
    [id, ready],
  );
  return <Context value={value}>{children}</Context>;
}

/** Shows one part of the app in a fixed theme, whatever the person has chosen. */
export function FixedTheme({ id, children }: PropsWithChildren<{ id: ThemeId }>) {
  const outer = useThemeChoice();
  const value = useMemo(() => ({ ...outer, id, theme: THEMES[id] }), [outer, id]);
  return <Context value={value}>{children}</Context>;
}

export function useThemeChoice() {
  const value = use(Context);
  if (!value) throw new Error("useTheme must be used inside ThemeProvider");
  return value;
}

export const useTheme = (): Theme => useThemeChoice().theme;
