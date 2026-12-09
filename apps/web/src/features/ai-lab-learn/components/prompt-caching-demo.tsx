"use client";

import { useMemo, useState } from "react";

/**
 * Illustrative prompt caching calculator. Costs are in "units", where
 * 1 unit = the normal price of 1,000 input tokens. The multipliers follow the
 * pattern in Anthropic's prompt caching docs at the time of writing (cache
 * write about 1.25x, cache read about 0.1x for many models). Check current
 * pricing before you plan real budgets.
 */

const WRITE = 1.25;
const READ = 0.1;

type Row = { index: number; kind: "full" | "write" | "read"; prefixCost: number; newCost: number };

function simulate(prefix: number, fresh: number, requests: number, caching: boolean, lateEvery: number) {
  const rows: Row[] = [];
  for (let i = 0; i < requests; i++) {
    const late = lateEvery > 0 && i > 0 && i % lateEvery === 0;
    let kind: Row["kind"] = "full";
    if (caching) kind = i === 0 || late ? "write" : "read";
    const mult = kind === "full" ? 1 : kind === "write" ? WRITE : READ;
    rows.push({ index: i + 1, kind, prefixCost: (prefix / 1000) * mult, newCost: fresh / 1000 });
  }
  const total = rows.reduce((sum, r) => sum + r.prefixCost + r.newCost, 0);
  return { rows, total };
}

const KIND_LABEL: Record<Row["kind"], string> = {
  full: "Full price",
  write: "Cache write",
  read: "Cache read",
};

const KIND_COLOR: Record<Row["kind"], string> = {
  full: "bg-slate-400",
  write: "bg-amber-500",
  read: "bg-emerald-500",
};

export function PromptCachingDemo() {
  const [prefix, setPrefix] = useState(20000);
  const [fresh, setFresh] = useState(500);
  const [requests, setRequests] = useState(10);
  const [late, setLate] = useState(false);

  const without = useMemo(() => simulate(prefix, fresh, requests, false, 0), [prefix, fresh, requests]);
  const withCache = useMemo(
    () => simulate(prefix, fresh, requests, true, late ? 4 : 0),
    [prefix, fresh, requests, late]
  );
  const saved = without.total > 0 ? 1 - withCache.total / without.total : 0;
  const maxRow = Math.max(...without.rows.map((r) => r.prefixCost + r.newCost), ...withCache.rows.map((r) => r.prefixCost + r.newCost));

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Slider
          label="Same start of prompt (tokens)"
          hint="Instructions, tool list, a long document"
          value={prefix}
          min={1000}
          max={50000}
          step={1000}
          onChange={setPrefix}
        />
        <Slider
          label="New text per request (tokens)"
          hint="The user's question"
          value={fresh}
          min={100}
          max={5000}
          step={100}
          onChange={setFresh}
        />
        <Slider label="Number of requests" value={requests} min={2} max={30} step={1} onChange={setRequests} />
      </div>
      <label className="flex items-center gap-2 text-[13px] text-[var(--color-secondary)]">
        <input type="checkbox" checked={late} onChange={(e) => setLate(e.target.checked)} className="h-4 w-4" />
        Every 4th request comes after a long pause, so the cache has expired
      </label>

      <div className="grid gap-3 sm:grid-cols-3">
        <Stat label="Without caching" value={`${without.total.toFixed(1)} units`} />
        <Stat label="With caching" value={`${withCache.total.toFixed(1)} units`} />
        <Stat label="Input cost saved" value={`${Math.round(saved * 100)}%`} strong />
      </div>

      <div className="flex flex-col gap-1.5" aria-label="Cost of each request with caching">
        <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-[var(--color-muted)]">
          Each request, with caching
        </p>
        {withCache.rows.map((row) => {
          const total = row.prefixCost + row.newCost;
          return (
            <div key={row.index} className="flex items-center gap-2 text-[12px]">
              <span className="w-7 shrink-0 text-right tabular-nums text-[var(--color-muted)]">#{row.index}</span>
              <div className="flex h-4 min-w-0 flex-1 overflow-hidden rounded bg-[var(--color-background)]">
                <div className={KIND_COLOR[row.kind]} style={{ width: `${(row.prefixCost / maxRow) * 100}%` }} />
                <div className="bg-sky-500" style={{ width: `${(row.newCost / maxRow) * 100}%` }} />
              </div>
              <span className="w-[104px] shrink-0 tabular-nums text-[var(--color-secondary)]">
                {total.toFixed(1)} · {KIND_LABEL[row.kind]}
              </span>
            </div>
          );
        })}
        <div className="mt-1 flex flex-wrap gap-3 text-[11.5px] text-[var(--color-muted)]">
          <Legend color="bg-amber-500" label="Start of prompt, saved to cache (costs a bit more)" />
          <Legend color="bg-emerald-500" label="Start of prompt, read from cache (much cheaper)" />
          <Legend color="bg-sky-500" label="New text (normal price)" />
        </div>
      </div>

      <p className="text-[12px] leading-relaxed text-[var(--color-muted)]">
        Illustrative numbers. 1 unit is the normal price of 1,000 input tokens. Writing to
        the cache is shown at 1.25× and reading at 0.1×, which matches the pattern in
        Anthropic&apos;s docs for many models. Real prices and multipliers vary by model and
        change over time, so check the current pricing page.
      </p>
    </div>
  );
}

function Slider({
  label,
  hint,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  hint?: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}) {
  return (
    <label className="flex flex-col gap-1 text-[13px] text-[var(--color-secondary)]">
      <span>
        {label}: <strong className="tabular-nums text-[var(--color-foreground)]">{value.toLocaleString("en-US")}</strong>
      </span>
      {hint ? <span className="text-[11.5px] text-[var(--color-muted)]">{hint}</span> : null}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full"
      />
    </label>
  );
}

function Stat({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-3">
      <p className="text-[12px] text-[var(--color-muted)]">{label}</p>
      <p
        className={`text-[20px] font-medium tabular-nums ${strong ? "text-emerald-600 dark:text-emerald-400" : "text-[var(--color-foreground)]"}`}
        aria-live="polite"
      >
        {value}
      </p>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`h-2.5 w-2.5 rounded-sm ${color}`} />
      {label}
    </span>
  );
}
