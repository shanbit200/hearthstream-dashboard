"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { THEME_COOKIE, THEMES, type Theme } from "@/lib/themes";

function applyTheme(theme: Theme) {
  document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=31536000; samesite=lax`;
  document.documentElement.setAttribute("data-concept", theme);
}

/** Switches theme straight away and remembers it in this browser. */
export function ThemePicker({ initial }: { initial: Theme }) {
  const router = useRouter();
  const [theme, setTheme] = useState(initial);

  return (
    <div className="theme-picker" role="group" aria-label="Theme">
      <small>Theme: {THEMES.find((t) => t.id === theme)?.name}</small>
      {THEMES.map((t) => (
        <button
          key={t.id}
          type="button"
          title={t.name}
          aria-label={`${t.name} theme`}
          aria-pressed={theme === t.id}
          onClick={() => {
            applyTheme(t.id);
            setTheme(t.id);
            router.refresh(); // The home page has a different layout per theme.
          }}
        >
          <i style={{ background: t.color }} />
        </button>
      ))}
    </div>
  );
}
