"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { trackEvent } from "@/lib/analytics/ga";

/**
 * State saved to localStorage so a returning visitor finds their last inputs.
 * The first render always uses `initial` (same as the server), then the saved
 * value is loaded after hydration to avoid a mismatch.
 */
export function usePersistentState<T>(key: string, initial: T, load?: () => T | null) {
  const [state, setState] = useState<T>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let next: T | null = load?.() ?? null;
    if (next === null) {
      try {
        const raw = window.localStorage.getItem(key);
        if (raw) next = { ...initial, ...JSON.parse(raw) } as T;
      } catch {
        // Corrupt or blocked storage: keep the defaults.
      }
    }
    // Reading browser-only storage after hydration is the intended pattern here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (next !== null) setState(next);
    setReady(true);
    // Load once on mount; `initial` and `load` are stable for a page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Storage full or disabled: the tool still works, it just won't remember.
    }
  }, [key, ready, state]);

  return [state, setState, ready] as const;
}

/** Sends `tool_used` once per page view, the first time the visitor interacts. */
export function useTrackFirstUse(tool: string) {
  const sent = useRef(false);
  return useCallback(
    (action: string) => {
      if (sent.current) return;
      sent.current = true;
      trackEvent("tool_used", { tool, action });
    },
    [tool]
  );
}

/** Track a specific action (copy, open, share, download) every time. */
export function trackToolAction(tool: string, action: string, extra: Record<string, string | number> = {}) {
  trackEvent("tool_action", { tool, action, ...extra });
}
