"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const PRESENCE_KEY = "ss_visitor_presence_sent_v1";
const LANDING_PATH_KEY = "ss_visitor_landing_path_v1";
const SESSION_KEY = "ss_visitor_session_id_v1";
/**
 * Visible time needed before a visit is logged.
 * Keep in step with MIN_LOGGED_DWELL_SECONDS in the API.
 */
const PRESENCE_DWELL_MS = 4000;
const HEARTBEAT_MS = 15_000;
/** Real interaction that proves a person is there. Bots that only load pages never trigger these. */
const INTERACTION_EVENTS = [
  "pointerdown",
  "click",
  "keydown",
  "scroll",
  "touchstart",
] as const;

/** Tab-scoped visible-time clock (survives SPA remounts of this component). */
const dwellClock = {
  opened: false,
  interacted: false,
  accumulatedMs: 0,
  visibleStartedAt: 0,
  currentPath: "",
  pageMs: {} as Record<string, number>,
  listenersBound: false,
  openTimer: 0 as number | undefined,
  heartbeatTimer: 0 as number | undefined,
};

function livePath(): string {
  return `${window.location.pathname || "/"}${window.location.search || ""}`.slice(
    0,
    512
  );
}

/** First page of this tab session (frozen so client navigations don't rewrite it). */
function freezeLandingPath(): string {
  const current = livePath();
  try {
    const existing = sessionStorage.getItem(LANDING_PATH_KEY);
    if (existing) return existing.slice(0, 512);
    sessionStorage.setItem(LANDING_PATH_KEY, current);
  } catch {
    /* private mode */
  }
  return current;
}

function clientSessionId(): string {
  try {
    const existing = sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing.slice(0, 64);
  } catch {
    /* private mode */
  }
  const id =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `s-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  try {
    sessionStorage.setItem(SESSION_KEY, id);
  } catch {
    /* private mode */
  }
  return id.slice(0, 64);
}

function collectLandingAttribution() {
  const path = freezeLandingPath();
  const referrer = document.referrer || undefined;
  const locale = navigator.language || undefined;
  const params = new URLSearchParams(window.location.search);
  const utmSource = params.get("utm_source")?.trim();
  const utmMedium = params.get("utm_medium")?.trim();
  const utmCampaign = params.get("utm_campaign")?.trim();

  let navType: string | undefined;
  try {
    const entry = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;
    if (entry?.type) navType = entry.type;
  } catch {
    /* older browsers */
  }

  let landingSource = "Direct";
  if (utmSource) {
    landingSource = [utmSource, utmMedium, utmCampaign].filter(Boolean).join(" / ");
  } else if (referrer) {
    try {
      const host = new URL(referrer).hostname.replace(/^www\./, "");
      const selfHost = window.location.hostname.replace(/^www\./, "");
      landingSource = host === selfHost ? "Internal" : host || "Referral";
    } catch {
      landingSource = "Referral";
    }
  } else if (navType === "reload") {
    landingSource = "Reload";
  } else if (navType === "back_forward") {
    landingSource = "Back/forward";
  }

  return {
    path,
    referrer,
    locale,
    landing_source: landingSource.slice(0, 256),
    nav_type: navType?.slice(0, 32),
  };
}

function addPageMs(path: string, ms: number) {
  if (!path || ms <= 0) return;
  dwellClock.pageMs[path] = (dwellClock.pageMs[path] || 0) + ms;
}

function flushActivePage() {
  if (!dwellClock.currentPath || !dwellClock.visibleStartedAt) return;
  const elapsed = Date.now() - dwellClock.visibleStartedAt;
  addPageMs(dwellClock.currentPath, elapsed);
  dwellClock.accumulatedMs += elapsed;
  dwellClock.visibleStartedAt = 0;
}

function notePath(path: string) {
  const next = (path || "/").slice(0, 512);
  if (!dwellClock.currentPath) {
    dwellClock.currentPath = next;
    return;
  }
  if (next === dwellClock.currentPath) return;
  if (document.visibilityState === "visible" && dwellClock.visibleStartedAt) {
    flushActivePage();
    dwellClock.visibleStartedAt = Date.now();
  }
  dwellClock.currentPath = next;
}

function visibleMs() {
  let total = dwellClock.accumulatedMs;
  if (document.visibilityState === "visible" && dwellClock.visibleStartedAt) {
    total += Date.now() - dwellClock.visibleStartedAt;
  }
  return total;
}

function dwellSeconds() {
  return Math.max(0, Math.floor(visibleMs() / 1000));
}

function pageDwellsPayload(): Record<string, number> {
  const out: Record<string, number> = {};
  const live =
    document.visibilityState === "visible" && dwellClock.visibleStartedAt
      ? Date.now() - dwellClock.visibleStartedAt
      : 0;
  const paths = new Set([
    ...Object.keys(dwellClock.pageMs),
    ...(dwellClock.currentPath ? [dwellClock.currentPath] : []),
  ]);
  for (const path of paths) {
    const ms =
      (dwellClock.pageMs[path] || 0) +
      (path === dwellClock.currentPath ? live : 0);
    const seconds = Math.floor(ms / 1000);
    if (seconds > 0) out[path] = seconds;
  }
  return out;
}

function postPresence(body: Record<string, unknown>, useBeacon: boolean) {
  const payload = JSON.stringify(body);
  if (useBeacon && typeof navigator.sendBeacon === "function") {
    try {
      const ok = navigator.sendBeacon(
        "/api/visitor/presence",
        new Blob([payload], { type: "application/json" })
      );
      if (ok) return;
    } catch {
      /* fall through */
    }
  }
  void fetch("/api/visitor/presence", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: payload,
    keepalive: true,
  }).catch(() => {
    /* best-effort */
  });
}

function sendPresence(opts?: { beacon?: boolean; forceOpen?: boolean }) {
  const forceOpen = opts?.forceOpen === true;
  if (!dwellClock.opened && !forceOpen) return;
  if (!dwellClock.opened) {
    try {
      sessionStorage.setItem(PRESENCE_KEY, "1");
    } catch {
      /* private mode */
    }
    dwellClock.opened = true;
  }
  postPresence(
    {
      ...collectLandingAttribution(),
      session_id: clientSessionId(),
      dwell_seconds: dwellSeconds(),
      page_dwells: pageDwellsPayload(),
    },
    opts?.beacon === true
  );
}

function pauseVisibleClock() {
  flushActivePage();
  window.clearTimeout(dwellClock.openTimer);
}

function startHeartbeat() {
  if (dwellClock.heartbeatTimer) return;
  dwellClock.heartbeatTimer = window.setInterval(() => {
    if (document.visibilityState === "visible") sendPresence();
  }, HEARTBEAT_MS);
}

/**
 * Logs the visit only when the visitor has really interacted (click, tap, key
 * press or scroll) AND has been visible for the threshold. Quiet page loads,
 * including most bots, never send anything.
 */
function scheduleOpen() {
  window.clearTimeout(dwellClock.openTimer);
  if (
    dwellClock.opened ||
    !dwellClock.interacted ||
    document.visibilityState === "hidden"
  ) {
    return;
  }
  dwellClock.openTimer = window.setTimeout(() => {
    // Timers can fire a hair early, which would round down to 3 seconds.
    if (visibleMs() < PRESENCE_DWELL_MS) {
      scheduleOpen();
      return;
    }
    sendPresence({ forceOpen: true });
    startHeartbeat();
  }, Math.max(1, PRESENCE_DWELL_MS - visibleMs()));
}

/** First real interaction marks the tab as a person; then the open timer can run. */
function noteInteraction() {
  if (dwellClock.interacted) return;
  dwellClock.interacted = true;
  scheduleOpen();
}

function resumeVisibleClock() {
  if (document.visibilityState === "visible" && !dwellClock.visibleStartedAt) {
    dwellClock.visibleStartedAt = Date.now();
  }
}

function ensureDwellTracking() {
  if (dwellClock.listenersBound) return;
  dwellClock.listenersBound = true;
  notePath(livePath());
  resumeVisibleClock();

  try {
    if (sessionStorage.getItem(PRESENCE_KEY)) dwellClock.opened = true;
  } catch {
    /* private mode */
  }

  const onVisibility = () => {
    if (document.visibilityState === "hidden") {
      pauseVisibleClock();
      if (dwellClock.opened) sendPresence({ beacon: true });
      return;
    }
    resumeVisibleClock();
    if (dwellClock.opened) sendPresence();
    else scheduleOpen();
  };

  const onPageHide = () => {
    pauseVisibleClock();
    if (dwellClock.opened) sendPresence({ beacon: true });
  };

  document.addEventListener("visibilitychange", onVisibility);
  window.addEventListener("pagehide", onPageHide);
  // Capture phase so scrolls inside nested containers count too.
  for (const name of INTERACTION_EVENTS) {
    window.addEventListener(name, noteInteraction, { passive: true, capture: true });
  }

  if (dwellClock.opened) startHeartbeat();
  else scheduleOpen();
}

/** Once per tab session after a real interaction and 4s visible stay; heartbeats update per-page dwell. */
export function VisitorPresenceTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    if (pathname.startsWith("/dashboard") || pathname === "/login") return;
    freezeLandingPath();
    clientSessionId();
    notePath(livePath());
    ensureDwellTracking();
  }, [pathname]);

  return null;
}
