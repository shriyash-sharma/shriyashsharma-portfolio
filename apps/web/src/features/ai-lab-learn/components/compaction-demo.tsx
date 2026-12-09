"use client";

import { useMemo, useState } from "react";

/**
 * Illustrative compaction simulator. A chat grows by one turn at a time.
 * When it passes a trigger point, older turns are swapped for a short summary
 * and the most recent turns are kept word for word. All sizes are made up
 * to show the idea.
 */

const LIMIT = 100_000;
const SYSTEM = 4_000;
const SUMMARY_BASE = 3_000;

type Snapshot = {
  summary: number;
  older: number;
  recent: number;
  compactions: number;
  lastCompactedAt: number | null;
};

function simulate(turns: number, turnSize: number, triggerPct: number, keepRecent: number) {
  let summary = 0;
  let list: number[] = [];
  let compactions = 0;
  let lastCompactedAt: number | null = null;
  for (let t = 1; t <= turns; t++) {
    list.push(turnSize);
    const total = SYSTEM + summary + list.reduce((a, b) => a + b, 0);
    if (total > (triggerPct / 100) * LIMIT && list.length > keepRecent) {
      // The new summary covers the old summary plus the turns being dropped.
      summary = Math.min(10_000, Math.round(summary * 0.5 + SUMMARY_BASE));
      list = list.slice(-keepRecent);
      compactions += 1;
      lastCompactedAt = t;
    }
  }
  const recentCount = Math.min(keepRecent, list.length);
  const recent = list.slice(-recentCount).reduce((a, b) => a + b, 0);
  const older = list.slice(0, list.length - recentCount).reduce((a, b) => a + b, 0);
  const snap: Snapshot = { summary, older, recent, compactions, lastCompactedAt };
  return snap;
}

export function CompactionDemo() {
  const [turns, setTurns] = useState(14);
  const [turnSize, setTurnSize] = useState(6_000);
  const [trigger, setTrigger] = useState(75);
  const [keep, setKeep] = useState(3);

  const withC = useMemo(() => simulate(turns, turnSize, trigger, keep), [turns, turnSize, trigger, keep]);
  const rawTotal = SYSTEM + turns * turnSize;
  const compactTotal = SYSTEM + withC.summary + withC.older + withC.recent;
  const pct = (n: number) => `${Math.min(100, (n / LIMIT) * 100)}%`;
  const over = rawTotal > LIMIT;

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Range label="Turns so far" value={turns} min={1} max={40} step={1} onChange={setTurns} format={(v) => String(v)} />
        <Range label="Size of each turn" value={turnSize} min={2_000} max={12_000} step={1_000} onChange={setTurnSize} format={(v) => `${(v / 1000).toFixed(0)}K tokens`} />
        <Range label="Compact when the window is this full" value={trigger} min={50} max={90} step={5} onChange={setTrigger} format={(v) => `${v}%`} />
        <Range label="Recent turns kept word for word" value={keep} min={1} max={6} step={1} onChange={setKeep} format={(v) => String(v)} />
      </div>

      <div className="flex flex-col gap-3">
        <Bar
          title="Without compaction"
          total={rawTotal}
          note={
            over
              ? "Over the limit. The request fails, or old text gets cut off without warning."
              : `${Math.round((rawTotal / LIMIT) * 100)}% of the window used. Every turn adds more.`
          }
          danger={over}
          trigger={trigger}
        >
          <div className="bg-slate-400" style={{ width: pct(SYSTEM) }} />
          <div className="bg-sky-500/70" style={{ width: `calc(${pct(rawTotal)} - ${pct(SYSTEM)})` }} />
        </Bar>
        <Bar
          title="With compaction"
          trigger={trigger}
          total={compactTotal}
          note={
            withC.compactions === 0
              ? "No compaction yet. The chat is still under the trigger point."
              : `Compacted ${withC.compactions} time${withC.compactions === 1 ? "" : "s"}, last at turn ${withC.lastCompactedAt}. Older turns now live in a short summary.`
          }
        >
          <div className="bg-slate-400" style={{ width: pct(SYSTEM) }} />
          <div className="bg-purple-500" style={{ width: pct(withC.summary) }} />
          <div className="bg-sky-500/70" style={{ width: pct(withC.older) }} />
          <div className="bg-sky-500" style={{ width: pct(withC.recent) }} />
        </Bar>
        <div className="flex flex-wrap gap-3 text-[11.5px] text-[var(--color-muted)]">
          <Legend color="bg-slate-400" label="Instructions" />
          <Legend color="bg-purple-500" label="Summary of older turns" />
          <Legend color="bg-sky-500/70" label="Older turns" />
          <Legend color="bg-sky-500" label="Recent turns kept as is" />
          <Legend color="bg-rose-500" label="Trigger point" />
        </div>
      </div>

      <p className="text-[12px] leading-relaxed text-[var(--color-muted)]">
        Illustrative numbers: a 100K-token window, 4K tokens of instructions and a summary
        of about 3K tokens. A summary always loses some detail, so keep facts that must
        never be lost in your instructions or in a file the agent can read again.
      </p>
    </div>
  );
}

function Bar({
  title,
  total,
  note,
  danger,
  trigger,
  children,
}: {
  title: string;
  total: number;
  note: string;
  danger?: boolean;
  trigger: number;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2 text-[13px]">
        <span className="font-medium text-[var(--color-foreground)]">{title}</span>
        <span className={`tabular-nums ${danger ? "text-rose-600 dark:text-rose-400" : "text-[var(--color-secondary)]"}`}>
          {(total / 1000).toFixed(0)}K / {LIMIT / 1000}K tokens
        </span>
      </div>
      <div className="relative h-6 overflow-hidden rounded-md border border-[var(--color-border)] bg-[var(--color-background)]">
        <div className="flex h-full">{children}</div>
        <div className="absolute inset-y-0 w-0.5 bg-rose-500" style={{ left: `${trigger}%` }} aria-hidden />
      </div>
      <p className={`text-[12.5px] ${danger ? "text-rose-600 dark:text-rose-400" : "text-[var(--color-secondary)]"}`} aria-live="polite">
        {note}
      </p>
    </div>
  );
}

function Range({
  label,
  value,
  min,
  max,
  step,
  onChange,
  format,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  format: (value: number) => string;
}) {
  return (
    <label className="flex flex-col gap-1 text-[13px] text-[var(--color-secondary)]">
      <span>
        {label}: <strong className="tabular-nums text-[var(--color-foreground)]">{format(value)}</strong>
      </span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full" />
    </label>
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
