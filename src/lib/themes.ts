/** The four looks. Each has its own colours (globals.css) and home page layout. */
export const THEMES = [
  { id: "cinema", name: "Cinema", color: "#f5a86d" },
  { id: "journal", name: "Journal", color: "#d5aa86" },
  { id: "gallery", name: "Gallery", color: "#55e0ce" },
  { id: "theatre", name: "Theatre", color: "#b9a6ff" },
] as const;

export type Theme = (typeof THEMES)[number]["id"];

export const DEFAULT_THEME: Theme = "cinema";
export const THEME_COOKIE = "hs_theme";

export function toTheme(value: string | undefined): Theme {
  return THEMES.find((t) => t.id === value)?.id ?? DEFAULT_THEME;
}

/** Runs in <head> before the first paint, so a saved theme never flashes. */
export const THEME_SCRIPT = `(function(){try{var m=document.cookie.match(/(?:^|; )${THEME_COOKIE}=(${THEMES.map((t) => t.id).join("|")})(?:;|$)/);if(m)document.documentElement.setAttribute("data-concept",m[1])}catch(e){}})()`;
