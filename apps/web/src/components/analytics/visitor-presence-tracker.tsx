"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const PRESENCE_KEY = "ss_visitor_presence_sent_v1";
const LANDING_PATH_KEY = "ss_visitor_landing_path_v1";
const PRESENCE_DWELL_MS = 2000;

/** First page of this tab session (frozen so client navigations don't rewrite it). */
function freezeLandingPath(): string {
  const current = `${window.location.pathname || "/"}${window.location.search || ""}`.slice(
    0,
    512
  );
  try {
    const existing = sessionStorage.getItem(LANDING_PATH_KEY);
    if (existing) return existing.slice(0, 512);
    sessionStorage.setItem(LANDING_PATH_KEY, current);
  } catch {
    /* private mode */
  }
  return current;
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

function pingVisitorPresence() {
  if (document.visibilityState === "hidden") return;
  try {
    if (sessionStorage.getItem(PRESENCE_KEY)) return;
    sessionStorage.setItem(PRESENCE_KEY, "1");
  } catch {
    /* private mode */
  }
  void fetch("/api/visitor/presence", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(collectLandingAttribution()),
    keepalive: true,
  }).catch(() => {
    /* best-effort */
  });
}

/** Once per tab session after ~2s visible stay on public pages. */
export function VisitorPresenceTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    if (pathname.startsWith("/dashboard") || pathname === "/login") return;
    freezeLandingPath();

    let cancelled = false;
    let waitingForVisible = false;

    const fireIfVisible = () => {
      if (cancelled) return;
      if (document.visibilityState === "hidden") {
        waitingForVisible = true;
        return;
      }
      waitingForVisible = false;
      pingVisitorPresence();
    };

    const onVisibility = () => {
      if (waitingForVisible && document.visibilityState === "visible") {
        fireIfVisible();
      }
    };

    const timer = window.setTimeout(fireIfVisible, PRESENCE_DWELL_MS);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [pathname]);

  return null;
}
