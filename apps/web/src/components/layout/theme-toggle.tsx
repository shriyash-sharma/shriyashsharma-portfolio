"use client";

import { useEffect, useSyncExternalStore } from "react";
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

function readTheme(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function subscribeToTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

/**
 * Light is the default theme (<html data-theme="light"> is rendered by the
 * root layout). Choosing dark sets data-theme="dark" and remembers it.
 * The data-theme attribute is the source of truth; this component reads it.
 */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeToTheme, readTheme, () => "light" as const);

  useEffect(() => {
    syncThemeColorMeta(theme);
  }, [theme]);

  function toggle() {
    const next: Theme = theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = next;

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
