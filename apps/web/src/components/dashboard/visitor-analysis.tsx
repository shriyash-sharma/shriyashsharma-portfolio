"use client";

import { useCallback, useEffect, useState } from "react";
import { siteConfig } from "@/lib/constants/site";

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
}: {
  label: string;
  fullText?: boolean;
}) {
  return (
    <span
      className={
        fullText
          ? "inline-flex max-w-full whitespace-normal break-all rounded-full border border-[var(--color-border)] bg-[var(--color-background)] px-2.5 py-1 text-[11px] text-[var(--color-secondary)]"
          : "inline-flex max-w-full truncate rounded-full border border-[var(--color-border)] bg-[var(--color-background)] px-2.5 py-1 text-[11px] text-[var(--color-secondary)]"
      }
    >
      {label}
    </span>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-[12px]">
      <span className="font-semibold text-[var(--color-foreground)]">{value}</span>
      <span className="text-[var(--color-muted)]">{label}</span>
    </span>
  );
}

export function VisitorAnalysis() {
  const [report, setReport] = useState<VisitorReport | null>(null);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (q?: string) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ limit: "50", skip: "0" });
      if (q?.trim()) params.set("search", q.trim());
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
      setReport(payload as VisitorReport);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load visitors");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const summary = report?.summary;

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
          Real browsers that stayed ~2s on the public site. Approximate place from IP
          (not GPS). Crawlers and bounce hits are skipped.
        </p>
      </header>

      {summary ? (
        <div className="flex flex-wrap gap-2">
          <Stat label="Visits" value={summary.total} />
          <Stat label="Unique IPs" value={summary.unique_ips} />
          <Stat label="Today" value={summary.today_count} />
          <Stat label="Last 7 days" value={summary.last_7d_count} />
          {formatDwell(summary.avg_dwell_seconds) ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-[12px]">
              <span className="font-semibold text-[var(--color-foreground)]">
                {formatDwell(summary.avg_dwell_seconds)}
              </span>
              <span className="text-[var(--color-muted)]">avg stay</span>
            </span>
          ) : null}
        </div>
      ) : null}

      <form
        className="flex flex-wrap gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void load(search);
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
          className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-2 text-[13px] text-[var(--color-foreground)]"
        >
          Search
        </button>
      </form>

      {summary && summary.top_pages?.length > 0 ? (
        <div className="grid gap-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-muted-2)]">
            Pages landed on
          </p>
          <div className="flex flex-wrap gap-2">
            {summary.top_pages.slice(0, 8).map((item) => (
              <Pill key={item.name} label={`${item.name} (${item.count})`} />
            ))}
          </div>
        </div>
      ) : null}

      {summary && summary.top_landing_sources.length > 0 ? (
        <div className="grid gap-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-muted-2)]">
            How they landed
          </p>
          <div className="flex flex-wrap gap-2">
            {summary.top_landing_sources.slice(0, 8).map((item) => (
              <Pill key={item.name} label={`${item.name} (${item.count})`} />
            ))}
          </div>
        </div>
      ) : null}

      {summary && summary.top_device_types.length > 0 ? (
        <div className="grid gap-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--color-muted-2)]">
            Devices
          </p>
          <div className="flex flex-wrap gap-2">
            {summary.top_device_types.slice(0, 8).map((item) => (
              <Pill key={item.name} label={`${item.name} (${item.count})`} />
            ))}
          </div>
        </div>
      ) : null}

      {error ? (
        <p className="text-[13px] text-red-400">{error}</p>
      ) : null}

      {loading && !report ? (
        <p className="text-[13px] text-[var(--color-muted)]">Loading…</p>
      ) : null}

      {!loading && report && report.items.length === 0 ? (
        <p className="text-[13px] text-[var(--color-muted)]">No visits yet.</p>
      ) : null}

      <div className="grid gap-2">
        {(report?.items ?? []).map((row) => {
          const place =
            [row.ip_city, row.ip_region].filter(Boolean).join(", ") ||
            row.place ||
            "Location unknown";
          return (
            <article
              key={row.id}
              className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold tracking-[-0.02em] text-[var(--color-foreground)]">
                    {place}
                  </p>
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
                    label={`Landed on: ${pageUrl(row.page_path)}`}
                  />
                ) : null}
                {formatDwell(row.dwell_seconds) ? (
                  <Pill label={`Stayed: ${formatDwell(row.dwell_seconds)}`} />
                ) : null}
                {pageDwellEntries(row.page_dwells).map(([path, seconds]) => (
                  <Pill
                    key={`${row.id}-${path}`}
                    fullText
                    label={`${pageUrl(path)} · ${formatDwell(seconds)}`}
                  />
                ))}
                {row.landing_source ? (
                  <Pill label={`Landed via: ${row.landing_source}`} />
                ) : null}
                {row.device_type ? <Pill label={row.device_type} /> : null}
                {row.device_os ? <Pill label={row.device_os} /> : null}
                {row.device_browser ? <Pill label={row.device_browser} /> : null}
                {row.nav_type ? <Pill label={row.nav_type} /> : null}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
