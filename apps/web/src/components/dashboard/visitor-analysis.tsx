"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { siteConfig } from "@/lib/constants/site";
import { cn } from "@/lib/utils/cn";

/** Visits per request. The list loads the next page when the bottom comes into view. */
const PAGE_SIZE = 25;

type CountItem = { name: string; count: number };

type VisitorRow = {
  id: string;
  ip_address?: string | null;
  place?: string | null;
  ip_city?: string | null;
  ip_region?: string | null;
  ip_country?: string | null;
  page_path?: string | null;
  referrer?: string | null;
  landing_source?: string | null;
  nav_type?: string | null;
  device_type?: string | null;
  device_os?: string | null;
  device_browser?: string | null;
  dwell_seconds?: number | null;
  page_dwells?: Record<string, number> | null;
  created_at: string;
};

type VisitorReport = {
  summary: {
    total: number;
    unique_ips: number;
    today_count: number;
    last_7d_count: number;
    top_countries: CountItem[];
    top_cities: CountItem[];
    top_landing_sources: CountItem[];
    top_device_types: CountItem[];
    top_pages: CountItem[];
    avg_dwell_seconds?: number | null;
  };
  items: VisitorRow[];
  total: number;
};

type Tone = "neutral" | "green" | "blue" | "amber" | "violet" | "rose";

const TONE_CLASSES: Record<Tone, string> = {
  neutral:
    "border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-secondary)]",
  green:
    "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300",
  blue: "border-sky-500/40 bg-sky-500/10 text-sky-600 dark:text-sky-300",
  amber: "border-amber-500/40 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  violet:
    "border-violet-500/40 bg-violet-500/10 text-violet-600 dark:text-violet-300",
  rose: "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-300",
};

const STAT_TONE_CLASSES: Record<Tone, string> = {
  neutral: "text-[var(--color-foreground)]",
  green: "text-emerald-600 dark:text-emerald-300",
  blue: "text-sky-600 dark:text-sky-300",
  amber: "text-amber-700 dark:text-amber-300",
  violet: "text-violet-600 dark:text-violet-300",
  rose: "text-rose-600 dark:text-rose-300",
};

function formatWhen(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function formatDwell(seconds?: number | null) {
  if (seconds == null || seconds <= 0) return "";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function pageUrl(path?: string | null) {
  const raw = (path || "").trim();
  if (!raw) return siteConfig.url;
  if (raw.startsWith("http://") || raw.startsWith("https://")) return raw;
  const origin = siteConfig.url.replace(/\/$/, "");
  const normalized = raw.startsWith("/") ? raw : `/${raw}`;
  return `${origin}${normalized}`;
}

function pageDwellEntries(dwells?: Record<string, number> | null) {
  if (!dwells) return [];
  return Object.entries(dwells)
    .filter(([, seconds]) => typeof seconds === "number" && seconds > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
}

function Pill({
  label,
  fullText = false,
  tone = "neutral",
  href,
}: {
  label: string;
  fullText?: boolean;
  tone?: Tone;
  href?: string;
}) {
  const className = cn(
    "inline-flex max-w-full items-center rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
    fullText ? "whitespace-normal break-all" : "truncate",
    TONE_CLASSES[tone]
  );
  if (href) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          className,
          "underline decoration-dotted underline-offset-2 hover:brightness-110"
        )}
      >
        {label}
      </a>
    );
  }
  return <span className={className}>{label}</span>;
}

function Stat({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: number | string;
  tone?: Tone;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px]",
        TONE_CLASSES[tone]
      )}
    >
      <span className={cn("font-semibold", STAT_TONE_CLASSES[tone])}>{value}</span>
      <span className="opacity-80">{label}</span>
    </span>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-muted-2)]">
      {children}
    </p>
  );
}

export function VisitorAnalysis() {
  const [report, setReport] = useState<VisitorReport | null>(null);
  const [items, setItems] = useState<VisitorRow[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const fetchPage = useCallback(async (q: string, skip: number) => {
    const params = new URLSearchParams({
      limit: String(PAGE_SIZE),
      skip: String(skip),
    });
    if (q) params.set("search", q);
    const res = await fetch(`/api/dashboard/visitors?${params}`, {
      cache: "no-store",
    });
    const payload = (await res.json().catch(() => null)) as
      | VisitorReport
      | { detail?: string; error?: string }
      | null;
    if (!res.ok) {
      const detail =
        payload && typeof payload === "object"
          ? ("detail" in payload && typeof payload.detail === "string"
              ? payload.detail
              : "error" in payload && typeof payload.error === "string"
                ? payload.error
                : null)
          : null;
      throw new Error(detail || `Failed to load visitors (${res.status})`);
    }
    return payload as VisitorReport;
  }, []);

  /** Shows the first page and the summary that comes with it. */
  const showFirstPage = useCallback((page: VisitorReport) => {
    setReport(page);
    setItems(page.items);
    setTotal(page.total);
  }, []);

  const showLoadError = useCallback((err: unknown) => {
    setError(err instanceof Error ? err.message : "Failed to load visitors");
  }, []);

  /** Starts a new search from the first page. */
  const loadFirst = useCallback(
    async (q?: string) => {
      const query = q?.trim() ?? "";
      setLoading(true);
      setError(null);
      setActiveQuery(query);
      try {
        showFirstPage(await fetchPage(query, 0));
      } catch (err) {
        showLoadError(err);
      } finally {
        setLoading(false);
      }
    },
    [fetchPage, showFirstPage, showLoadError]
  );

  /** Loads the next page when the bottom of the list scrolls into view. */
  const loadMore = useCallback(async () => {
    if (loading || loadingMore || items.length >= total) return;
    setLoadingMore(true);
    try {
      const page = await fetchPage(activeQuery, items.length);
      setItems((prev) => [...prev, ...page.items]);
      setTotal(page.total);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load visitors");
    } finally {
      setLoadingMore(false);
    }
  }, [activeQuery, fetchPage, items.length, loading, loadingMore, total]);

  // State starts as loading, so the first load only sets state once the fetch settles.
  useEffect(() => {
    let current = true;
    fetchPage("", 0)
      .then(
        (page) => {
          if (current) showFirstPage(page);
        },
        (err: unknown) => {
          if (current) showLoadError(err);
        }
      )
      .finally(() => {
        if (current) setLoading(false);
      });
    return () => {
      current = false;
    };
  }, [fetchPage, showFirstPage, showLoadError]);

  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) void loadMore();
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [loadMore]);

  const summary = report?.summary;
  const allLoaded = !loading && items.length > 0 && items.length >= total;

  return (
    <div className="grid gap-5">
      <header className="grid gap-2">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--color-muted-2)]">
          Site analysis
        </p>
        <h1 className="text-[24px] font-semibold tracking-[-0.05em] text-[var(--color-foreground)] sm:text-[28px]">
          Visitors
        </h1>
        <p className="max-w-2xl text-[13px] leading-6 text-[var(--color-secondary)]">
          Real people who stayed at least 4 seconds and scrolled, clicked or tapped.
          Approximate place from IP (not GPS). Crawlers and quiet page loads are not
          stored.
        </p>
      </header>

      {summary ? (
        <div className="flex flex-wrap gap-2">
          <Stat label="Visits" value={summary.total} tone="blue" />
          <Stat label="Unique IPs" value={summary.unique_ips} tone="violet" />
          <Stat label="Today" value={summary.today_count} tone="green" />
          <Stat label="Last 7 days" value={summary.last_7d_count} tone="amber" />
          {formatDwell(summary.avg_dwell_seconds) ? (
            <Stat
              label="avg stay"
              value={formatDwell(summary.avg_dwell_seconds)}
              tone="rose"
            />
          ) : null}
        </div>
      ) : null}

      <form
        className="flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void loadFirst(search);
        }}
      >
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search city, country, IP, path, device…"
          className="min-w-[220px] flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-[13px] text-[var(--color-foreground)] outline-none placeholder:text-[var(--color-muted)] focus:border-[var(--color-border-strong)]"
        />
        <button
          type="submit"
          className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-2 text-[13px] text-[var(--color-foreground)] transition-colors hover:border-[var(--color-border-strong)]"
        >
          Search
        </button>
      </form>

      {summary && summary.top_pages?.length > 0 ? (
        <div className="grid gap-2">
          <SectionLabel>Pages landed on</SectionLabel>
          <div className="flex flex-wrap gap-2">
            {summary.top_pages.slice(0, 8).map((item) => (
              <Pill
                key={item.name}
                tone="blue"
                href={pageUrl(item.name)}
                label={`${item.name} (${item.count})`}
              />
            ))}
          </div>
        </div>
      ) : null}

      {summary && summary.top_landing_sources.length > 0 ? (
        <div className="grid gap-2">
          <SectionLabel>How they landed</SectionLabel>
          <div className="flex flex-wrap gap-2">
            {summary.top_landing_sources.slice(0, 8).map((item) => (
              <Pill
                key={item.name}
                tone="amber"
                label={`${item.name} (${item.count})`}
              />
            ))}
          </div>
        </div>
      ) : null}

      {summary && summary.top_device_types.length > 0 ? (
        <div className="grid gap-2">
          <SectionLabel>Devices</SectionLabel>
          <div className="flex flex-wrap gap-2">
            {summary.top_device_types.slice(0, 8).map((item) => (
              <Pill
                key={item.name}
                tone="violet"
                label={`${item.name} (${item.count})`}
              />
            ))}
          </div>
        </div>
      ) : null}

      {error ? (
        <p className="text-[13px] text-red-400">{error}</p>
      ) : null}

      {loading && items.length === 0 ? (
        <p className="text-[13px] text-[var(--color-muted)]">Loading…</p>
      ) : null}

      {!loading && items.length === 0 && !error ? (
        <p className="text-[13px] text-[var(--color-muted)]">No visits yet.</p>
      ) : null}

      <div className="grid gap-2">
        {items.map((row) => {
          const place =
            [row.ip_city, row.ip_region].filter(Boolean).join(", ") ||
            row.place ||
            "Location unknown";
          return (
            <article
              key={row.id}
              className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 transition-colors hover:border-[var(--color-border-strong)]"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[14px] font-semibold tracking-[-0.02em] text-[var(--color-foreground)]">
                      {place}
                    </p>
                    {row.landing_source ? (
                      <Pill tone="amber" label={`Landed via: ${row.landing_source}`} />
                    ) : null}
                  </div>
                  <p className="mt-0.5 text-[12px] text-[var(--color-muted)]">
                    {row.ip_country ? `Country: ${row.ip_country}` : "Country: looking up…"}
                  </p>
                </div>
                <p className="text-[11px] text-[var(--color-muted)]">
                  {formatWhen(row.created_at)}
                </p>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {row.ip_address ? <Pill label={row.ip_address} /> : null}
                {row.page_path ? (
                  <Pill
                    fullText
                    tone="blue"
                    href={pageUrl(row.page_path)}
                    label={`Landed on: ${pageUrl(row.page_path)}`}
                  />
                ) : null}
                {formatDwell(row.dwell_seconds) ? (
                  <Pill
                    tone="green"
                    label={`Stayed: ${formatDwell(row.dwell_seconds)}`}
                  />
                ) : null}
                {pageDwellEntries(row.page_dwells).map(([path, seconds]) => (
                  <Pill
                    key={`${row.id}-${path}`}
                    fullText
                    tone="violet"
                    href={pageUrl(path)}
                    label={`${pageUrl(path)} · ${formatDwell(seconds)}`}
                  />
                ))}
                {row.device_type ? <Pill tone="violet" label={row.device_type} /> : null}
                {row.device_os ? <Pill label={row.device_os} /> : null}
                {row.device_browser ? <Pill label={row.device_browser} /> : null}
                {row.nav_type ? <Pill label={row.nav_type} /> : null}
              </div>
            </article>
          );
        })}
      </div>

      <div ref={sentinelRef} className="h-px" aria-hidden="true" />
      {loadingMore ? (
        <p className="text-center text-[12px] text-[var(--color-muted)]">Loading more…</p>
      ) : null}
      {allLoaded ? (
        <p className="text-center text-[12px] text-[var(--color-muted)]">
          All {total} visits loaded.
        </p>
      ) : null}
    </div>
  );
}
