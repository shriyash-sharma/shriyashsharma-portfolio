"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const STORAGE_KEY = "ss_theme_v1";

// Browser UI colors (address bar on mobile) that match each theme's background.
const THEME_COLORS = { dark: "#080808", light: "#fafaf9" } as const;

type Theme = "dark" | "light";

function syncThemeColorMeta(theme: Theme) {
  document
    .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
    .forEach((meta) => {
      meta.content = THEME_COLORS[theme];
    });
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");

  useEffect(() => {
    const current: Theme =
      document.documentElement.dataset.theme === "light" ? "light" : "dark";
    setTheme(current);
    syncThemeColorMeta(current);
  }, []);

  function toggle() {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);

    if (next === "light") {
      document.documentElement.dataset.theme = "light";
    } else {
      delete document.documentElement.dataset.theme;
    }
    syncThemeColorMeta(next);

    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Storage may be unavailable (private mode); the theme still applies for this visit.
    }
  }

  const isLight = theme === "light";
  const label = isLight ? "Switch to dark theme" : "Switch to light theme";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--color-border)]",
        "bg-[var(--color-surface-2)] text-[var(--color-secondary)]",
        "transition-colors duration-[140ms] hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]"
      )}
    >
      {isLight ? <Moon size={15} /> : <Sun size={15} />}
    </button>
  );
}
