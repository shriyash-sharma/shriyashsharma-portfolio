"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Gauge, Search, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import {
  bucketOf,
  bucketsByDistance,
  searchVectors,
  VECTOR_BUCKETS,
  VECTOR_DOCS,
  VECTOR_QUERIES,
  type ScoredDoc,
} from "@/lib/ai-lab/vector-search";

type Mode = "exact" | "approximate";

const CENTER = 50;
const RADIUS = 36;

function point(angle: number, radius = RADIUS) {
  const radians = (angle * Math.PI) / 180;
  return {
    x: CENTER + radius * Math.cos(radians),
    y: CENTER - radius * Math.sin(radians),
  };
}

function wedgePath(from: number, to: number, radius = RADIUS + 8) {
  const start = point(from, radius);
  const end = point(to, radius);
  return `M ${CENTER} ${CENTER} L ${start.x} ${start.y} A ${radius} ${radius} 0 0 0 ${end.x} ${end.y} Z`;
}

const pct = (value: number) => `${Math.round(value * 100)}%`;

export function VectorSearchExplorer() {
  const [queryIndex, setQueryIndex] = React.useState(0);
  const [topK, setTopK] = React.useState(5);
  const [threshold, setThreshold] = React.useState(0.5);
  const [mode, setMode] = React.useState<Mode>("approximate");
  const [probe, setProbe] = React.useState(1);

  const query = VECTOR_QUERIES[queryIndex];
  const exact = searchVectors(query.angle, { topK, threshold: -1 });
  const run = searchVectors(query.angle, {
    topK,
    threshold,
    probe: mode === "approximate" ? probe : undefined,
  });
  const exactIds = new Set(exact.results.map((doc) => doc.id));
  const ranked = [...run.results, ...run.belowThreshold];
  const found = ranked.filter((doc) => exactIds.has(doc.id)).length;
  const searchedBuckets = new Set(
    mode === "approximate"
      ? bucketsByDistance(query.angle).slice(0, probe).map((b) => b.id)
      : VECTOR_BUCKETS.map((b) => b.id)
  );
  const resultIds = new Set(run.results.map((doc) => doc.id));
  const speedup = VECTOR_DOCS.length / Math.max(run.compared, 1);
  const missed = exact.results.filter((doc) => !ranked.some((r) => r.id === doc.id));

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* Query picker */}
      <Panel
        icon={Search}
        title="1. Pick a question"
        hint="Each question has already been turned into a vector: a list of numbers that stands for its meaning. The search compares it with 24 documents that were turned into vectors the same way."
      >
        <div className="flex flex-wrap gap-1.5">
          {VECTOR_QUERIES.map((item, index) => (
            <Chip key={item.text} active={index === queryIndex} onClick={() => setQueryIndex(index)}>
              {item.text}
            </Chip>
          ))}
        </div>
      </Panel>

      {/* Verdict */}
      <section
        className="rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-4 sm:p-5"
        aria-live="polite"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-[15px] font-medium text-[var(--color-foreground)]">
            {mode === "exact"
              ? `Full search checked all ${VECTOR_DOCS.length} documents`
              : `Fast search checked ${run.compared} of ${VECTOR_DOCS.length} documents and found ${found} of the ${exact.results.length} best matches`}
          </span>
          {mode === "approximate" && run.compared < VECTOR_DOCS.length ? (
            <span className="text-[12.5px] text-[var(--color-secondary)]">
              about {speedup.toFixed(speedup >= 2 ? 0 : 1)}× less work
            </span>
          ) : null}
        </div>
        <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-secondary)]">
          {mode === "approximate" && missed.length
            ? `It missed ${missed.map((doc) => `“${doc.text}”`).join(" and ")}, because ${missed.length > 1 ? "they are" : "it is"} in a bucket it didn't search. `
            : ""}
          {query.lesson}
        </p>
      </section>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Map */}
        <section className="flex flex-col gap-3 lg:col-span-6">
          <Panel
            icon={Gauge}
            title="The map"
            hint="Each dot is a document. The line from the middle is your question. The closer a dot is to the line, the better it matches."
          >
            <div className="overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-background)]">
              <svg viewBox="0 0 100 100" className="aspect-square w-full" role="img" aria-label="Query vector and document vectors on a circle">
                {VECTOR_BUCKETS.map((bucket) => (
                  <path
                    key={bucket.id}
                    d={wedgePath(bucket.centroid - 45, bucket.centroid + 45)}
                    fill={searchedBuckets.has(bucket.id) ? "var(--color-foreground)" : "transparent"}
                    opacity={searchedBuckets.has(bucket.id) ? 0.06 : 0}
                  />
                ))}
                {[0, 90, 180, 270].map((angle) => {
                  const end = point(angle, RADIUS + 8);
                  return (
                    <line key={angle} x1={CENTER} y1={CENTER} x2={end.x} y2={end.y} stroke="var(--color-border)" strokeWidth={0.25} strokeDasharray="1 1" />
                  );
                })}
                <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" stroke="var(--color-border)" strokeWidth={0.25} />
                {VECTOR_BUCKETS.map((bucket) => {
                  const p = point(bucket.centroid, RADIUS + 11);
                  return (
                    <text key={`label-${bucket.id}`} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle" fontSize={2.6} fill="var(--color-muted)">
                      {bucket.label}
                    </text>
                  );
                })}
                {(() => {
                  const tip = point(query.angle, RADIUS + 4);
                  return (
                    <line x1={CENTER} y1={CENTER} x2={tip.x} y2={tip.y} stroke="var(--color-foreground)" strokeWidth={0.6} />
                  );
                })()}
                {VECTOR_DOCS.map((doc) => {
                  const p = point(doc.angle);
                  const inResults = resultIds.has(doc.id);
                  const skipped = !searchedBuckets.has(bucketOf(doc.angle));
                  return (
                    <g key={doc.id}>
                      {inResults ? (
                        <circle cx={p.x} cy={p.y} r={2.6} fill="none" stroke="var(--color-foreground)" strokeWidth={0.4} />
                      ) : null}
                      <circle
                        cx={p.x}
                        cy={p.y}
                        r={1.4}
                        fill={exactIds.has(doc.id) ? "#6ee7a0" : "var(--color-secondary)"}
                        opacity={skipped ? 0.25 : 1}
                      >
                        <title>{doc.text}</title>
                      </circle>
                    </g>
                  );
                })}
                <circle cx={CENTER} cy={CENTER} r={0.9} fill="var(--color-foreground)" />
              </svg>
            </div>
            <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-[var(--color-secondary)]">
              <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[#6ee7a0]" /> Best {topK} (full search)</li>
              <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full border border-[var(--color-foreground)]" /> Returned</li>
              <li className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[var(--color-secondary)] opacity-30" /> Not checked</li>
            </ul>
          </Panel>
        </section>

        {/* Controls + results */}
        <section className="flex flex-col gap-4 lg:col-span-6">
          <Panel icon={SlidersHorizontal} title="2. Change the settings" hint="Change one thing at a time and watch the list and the summary above.">
            <div className="grid grid-cols-2 gap-1.5">
              <Chip active={mode === "exact"} onClick={() => setMode("exact")}>
                Full search (check every document)
              </Chip>
              <Chip active={mode === "approximate"} onClick={() => setMode("approximate")}>
                Fast search (check nearby buckets only)
              </Chip>
            </div>
            {mode === "approximate" ? (
              <Slider
                label="Buckets to search"
                value={probe}
                display={`${probe} of ${VECTOR_BUCKETS.length}`}
                min={1}
                max={VECTOR_BUCKETS.length}
                step={1}
                onChange={setProbe}
                hint="The documents are grouped into buckets by topic. Searching more buckets finds more of the best matches, but it takes more work. Real vector databases have a setting like this."
              />
            ) : null}
            <Slider
              label="Number of results (top-k)"
              value={topK}
              display={`${topK} results`}
              min={1}
              max={8}
              step={1}
              onChange={setTopK}
              hint="Top-k means you get back the k closest documents. Here k is this number."
            />
            <Slider
              label="Minimum score"
              value={threshold}
              display={pct(threshold)}
              min={0}
              max={0.95}
              step={0.05}
              onChange={setThreshold}
              hint="Anything that scores lower than this is dropped, even if there's room for it."
            />
          </Panel>

          <Panel icon={Search} title="3. Results" hint="Best match first. The score shows how close each document is to your question.">
            <ol className="flex flex-col gap-1.5">
              {ranked.map((doc, index) => (
                <ResultRow
                  key={doc.id}
                  doc={doc}
                  rank={index + 1}
                  dropped={doc.score < threshold}
                  inExactTop={exactIds.has(doc.id)}
                />
              ))}
            </ol>
            {run.results.length === 0 ? (
              <p className="text-[12.5px] text-[var(--color-secondary)]">
                Nothing scores high enough. Lower the minimum score to see results.
              </p>
            ) : null}
          </Panel>
        </section>
      </div>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
          <h2 className="text-[14px] font-medium text-[var(--color-foreground)]">How this works</h2>
          <ul className="mt-2 flex flex-col gap-2 text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
            <li><strong className="text-[var(--color-foreground)]">The score</strong> is called cosine similarity. It checks how closely two vectors point the same way. 100% means the same direction. 0% means they have nothing in common.</li>
            <li><strong className="text-[var(--color-foreground)]">Full search</strong> compares your question with every document. You always get the true best matches. With millions of documents, though, it gets slow.</li>
            <li><strong className="text-[var(--color-foreground)]">Fast search</strong> (also called approximate search) only checks the most likely part of the collection. It&apos;s much quicker, but now and then it misses a good match.</li>
          </ul>
          <p className="mt-3 text-[11.5px] leading-relaxed text-[var(--color-muted)]">
            The vectors here are simple ones I placed by hand, and the question vectors were worked out in advance. Everything runs in your browser. Real vectors have hundreds of numbers each, but the ranking works the same way.
          </p>
        </article>
        <article className="flex flex-col rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
          <h2 className="text-[14px] font-medium text-[var(--color-foreground)]">Where this fits</h2>
          <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
            RAG is when an AI looks things up before it answers. A RAG system runs this kind of search to choose which pieces of text to give the AI. Teams change these settings to balance good answers against speed and cost.
          </p>
          <Link
            href="/ai-lab/prompt-engineering-lab"
            className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[13px] font-medium text-[var(--color-foreground)] underline-offset-4 hover:underline"
          >
            Next: see how the wording of a prompt changes the answer
            <ArrowRight size={14} />
          </Link>
        </article>
      </section>
    </div>
  );
}

function ResultRow({
  doc,
  rank,
  dropped,
  inExactTop,
}: {
  doc: ScoredDoc;
  rank: number;
  dropped: boolean;
  inExactTop: boolean;
}) {
  return (
    <li
      className={cn(
        "flex items-center gap-2.5 rounded-md border px-2.5 py-2",
        dropped
          ? "border-dashed border-[var(--color-border)] opacity-60"
          : "border-[var(--color-border)] bg-[var(--color-background)]"
      )}
    >
      <span className="w-5 shrink-0 font-mono text-[11.5px] text-[var(--color-muted)]">#{rank}</span>
      <span className={cn("h-2 w-2 shrink-0 rounded-full", inExactTop ? "bg-[#6ee7a0]" : "bg-[var(--color-secondary)]")} />
      <span className={cn("min-w-0 flex-1 text-[12.5px]", dropped ? "text-[var(--color-muted)] line-through" : "text-[var(--color-foreground)]")}>
        {doc.text}
      </span>
      <span className="hidden h-1.5 w-14 shrink-0 rounded-full bg-[var(--color-surface-3)] sm:block">
        <span className="block h-full rounded-full bg-[var(--color-foreground)]" style={{ width: `${Math.max(doc.score, 0.02) * 100}%` }} />
      </span>
      <span className="w-10 shrink-0 text-right font-mono text-[11.5px] text-[var(--color-secondary)]">{pct(Math.max(doc.score, 0))}</span>
    </li>
  );
}

function Slider({
  label,
  value,
  display,
  min,
  max,
  step,
  onChange,
  hint,
}: {
  label: string;
  value: number;
  display: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  hint: string;
}) {
  const id = React.useId();
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[12.5px] text-[var(--color-foreground)]">{label}</label>
        <span className="font-mono text-[12px] font-medium text-[var(--color-foreground)]">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-[var(--color-foreground)]"
      />
      <p className="text-[11.5px] leading-relaxed text-[var(--color-muted)]">{hint}</p>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-2.5 py-1 text-[12px] transition-colors",
        active
          ? "border-[var(--color-border-strong)] bg-[var(--color-surface-3)] text-[var(--color-foreground)]"
          : "border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]"
      )}
    >
      {children}
    </button>
  );
}

function Panel({
  icon: Icon,
  title,
  hint,
  children,
}: {
  icon: typeof Search;
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
      <div className="mb-3 flex min-w-0 items-start gap-2.5">
        <span className="mt-[1px] inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-muted)]">
          <Icon size={14} />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-[14px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">{title}</h2>
          <p className="text-[12.5px] leading-relaxed text-[var(--color-secondary)]">{hint}</p>
        </div>
      </div>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}
