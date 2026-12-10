"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  FileText,
  Layers,
  Scissors,
  SlidersHorizontal,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import {
  buildLongContextSample,
  CONTEXT_WINDOW_KEY_FACT,
  CONTEXT_WINDOW_MODELS,
  CONTEXT_WINDOW_SAMPLE_TEXT,
} from "@/lib/ai-lab/context-window";

/** Rough English estimate used throughout: about 1 token per 4 characters. */
function estimateTokens(chars: number): number {
  return chars === 0 ? 0 : Math.max(1, Math.ceil(chars / 4));
}

function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-US").format(Math.round(value));
}

function formatWindow(tokens: number): string {
  if (tokens >= 1_000_000) return `${tokens / 1_000_000}M`;
  if (tokens >= 1_000) return `${Math.round(tokens / 1_000)}K`;
  return String(tokens);
}

const CUSTOM_ID = "custom";
const CUSTOM_MIN = 1_000;
const CUSTOM_MAX = 64_000;
/** RAG comparison: 4 retrieved chunks of ~800 characters (~200 tokens) each. */
const RAG_CHUNKS = 4;
const RAG_CHUNK_TOKENS = 200;
/** How much text to show on each side of the cut point. */
const CUT_PREVIEW_CHARS = 700;

type Budget = { system: number; history: number; answer: number };

const BUDGET_PARTS: {
  key: keyof Budget;
  label: string;
  max: number;
  step: number;
  color: string;
  hint: string;
}[] = [
  {
    key: "system",
    label: "System instructions",
    max: 2_000,
    step: 100,
    color: "bg-sky-400/70",
    hint: "The rules the app sends with every request",
  },
  {
    key: "history",
    label: "Chat history",
    max: 8_000,
    step: 250,
    color: "bg-violet-400/70",
    hint: "Earlier messages in the conversation",
  },
  {
    key: "answer",
    label: "Answer reserve",
    max: 4_000,
    step: 100,
    color: "bg-amber-400/70",
    hint: "Room kept free for the model's reply",
  },
];

export function ContextWindowVisualizer({
  maxContentChars = 9000,
}: {
  maxContentChars?: number;
}) {
  const longSample = React.useMemo(
    () => buildLongContextSample(maxContentChars),
    [maxContentChars]
  );
  const shortSample = CONTEXT_WINDOW_SAMPLE_TEXT.slice(0, maxContentChars);

  const [input, setInput] = React.useState(longSample);
  const [budget, setBudget] = React.useState<Budget>({
    system: 400,
    history: 1_500,
    answer: 800,
  });
  const [selectedId, setSelectedId] = React.useState(CONTEXT_WINDOW_MODELS[0].id);
  const [customWindow, setCustomWindow] = React.useState(16_000);

  const text = input.trim();
  const chars = text.length;
  const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
  const textTokens = estimateTokens(chars);
  const reserved = budget.system + budget.history + budget.answer;
  const totalTokens = reserved + textTokens;

  const windows = [
    ...CONTEXT_WINDOW_MODELS.map((model) => ({
      id: model.id,
      name: model.name,
      size: model.contextWindow,
      note: model.bestFor,
    })),
    {
      id: CUSTOM_ID,
      name: `Custom · ${formatWindow(customWindow)}`,
      size: customWindow,
      note: "Set any size with the slider",
    },
  ];
  const selected = windows.find((w) => w.id === selectedId) ?? windows[0];

  // Truncation: the fixed parts are sent first; the document gets what is left
  // and its end is cut off (the most common simple strategy).
  const roomForText = Math.max(0, selected.size - reserved);
  const visibleTokens = Math.min(textTokens, roomForText);
  const droppedTokens = textTokens - visibleTokens;
  const visibleChars =
    textTokens === 0 ? 0 : Math.floor(chars * (visibleTokens / textTokens));
  const visibleText = text.slice(0, visibleChars);
  const hiddenText = text.slice(visibleChars);
  const keyFactHidden =
    text.includes(CONTEXT_WINDOW_KEY_FACT) &&
    !visibleText.includes(CONTEXT_WINDOW_KEY_FACT);
  const ragTokens = reserved + Math.min(textTokens, RAG_CHUNKS * RAG_CHUNK_TOKENS);

  function updateBudget(key: keyof Budget, value: number) {
    setBudget((previous) => ({ ...previous, [key]: value }));
  }

  return (
    <div className="grid gap-6 pb-16 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,440px)_minmax(0,1fr)]">
      {/* Left: inputs, independently scrollable on desktop */}
      <div className="lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto lg:overscroll-contain lg:pr-1 lg:[scrollbar-width:thin]">
        <div className="flex flex-col gap-4">
          <Panel
            icon={FileText}
            title="1. Your text"
            hint="A long help-center document is loaded. Its most important fact is in the last line."
          >
            <div className="flex flex-wrap gap-1.5">
              <ChipButton active={input === longSample} onClick={() => setInput(longSample)}>
                Long document
              </ChipButton>
              <ChipButton active={input === shortSample} onClick={() => setInput(shortSample)}>
                Short text
              </ChipButton>
              <ChipButton active={false} onClick={() => setInput("")}>
                <Trash2 size={11} />
                Clear
              </ChipButton>
            </div>
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value.slice(0, maxContentChars))}
              maxLength={maxContentChars}
              placeholder="Paste any text to see how many tokens it uses…"
              spellCheck={false}
              className={cn(
                "h-48 w-full resize-y rounded-lg border border-[var(--color-border)] lg:h-56",
                "bg-[var(--color-background)] p-3.5 font-mono text-[12.5px] leading-relaxed",
                "text-[var(--color-foreground)] placeholder:text-[var(--color-muted)]",
                "focus-visible:border-[var(--color-border-strong)] focus-visible:outline-none"
              )}
            />
            <div className="grid grid-cols-3 gap-2">
              <StatChip label="Characters" value={formatNumber(chars)} />
              <StatChip label="Words" value={formatNumber(words)} />
              <StatChip label="≈ Tokens" value={formatNumber(textTokens)} />
            </div>
            <p className="text-[11.5px] leading-relaxed text-[var(--color-muted)]">
              A token is a small piece of a word. As a rough guide, 1 token is about 4 letters of English. Up to {formatNumber(maxContentChars)} characters.
            </p>
          </Panel>

          <Panel
            icon={SlidersHorizontal}
            title="2. The rest of the prompt"
            hint="Your text is not sent alone. Every request also includes these parts, and they all share the same space."
          >
            <div className="flex flex-col gap-3">
              {BUDGET_PARTS.map((part) => (
                <label key={part.key} className="flex flex-col gap-1.5">
                  <span className="flex items-center justify-between gap-2 text-[12.5px]">
                    <span className="flex items-center gap-2 text-[var(--color-foreground)]">
                      <span className={cn("h-2.5 w-2.5 rounded-sm", part.color)} />
                      {part.label}
                    </span>
                    <span className="font-mono text-[12px] text-[var(--color-secondary)]">
                      {formatNumber(budget[part.key])} tokens
                    </span>
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={part.max}
                    step={part.step}
                    value={budget[part.key]}
                    onChange={(event) => updateBudget(part.key, Number(event.target.value))}
                    className="w-full accent-[var(--color-foreground)]"
                  />
                  <span className="text-[11.5px] text-[var(--color-muted)]">{part.hint}</span>
                </label>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      {/* Right: results */}
      <div className="flex min-w-0 flex-col gap-4">
        <Panel
          icon={Layers}
          title="3. Pick a context window"
          hint={`A context window is the most text a model can read at once. Your whole prompt is about ${formatNumber(totalTokens)} tokens. Which windows can hold it?`}
        >
          <div className="grid gap-2 sm:grid-cols-2">
            {windows.map((w) => {
              const fits = totalTokens <= w.size;
              const usedPct = Math.min(100, (totalTokens / w.size) * 100);
              const active = w.id === selected.id;
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => setSelectedId(w.id)}
                  aria-pressed={active}
                  className={cn(
                    "flex flex-col gap-2 rounded-lg border p-3 text-left transition-colors",
                    active
                      ? "border-[var(--color-border-strong)] bg-[var(--color-surface-3)]"
                      : "border-[var(--color-border)] bg-[var(--color-surface-2)] hover:border-[var(--color-border-strong)]"
                  )}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-medium text-[var(--color-foreground)]">
                      {w.name}
                    </span>
                    <span
                      className={cn(
                        "shrink-0 rounded px-1.5 py-0.5 text-[11px] font-medium",
                        fits
                          ? "bg-emerald-400/10 text-emerald-300"
                          : "bg-[#3a221f] text-[#ffb4a8]"
                      )}
                    >
                      {fits ? "Fits" : `Over by ${formatNumber(totalTokens - w.size)}`}
                    </span>
                  </span>
                  <span className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-background)]">
                    <span
                      className={cn(
                        "block h-full rounded-full",
                        fits ? "bg-[var(--color-foreground)]" : "bg-[#d96b5f]"
                      )}
                      style={{ width: `${Math.max(usedPct, 1)}%` }}
                    />
                  </span>
                  <span className="text-[11.5px] text-[var(--color-muted)]">{w.note}</span>
                </button>
              );
            })}
          </div>
          {selected.id === CUSTOM_ID ? (
            <label className="flex flex-col gap-1.5 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] p-3">
              <span className="flex items-center justify-between text-[12.5px] text-[var(--color-foreground)]">
                Custom window size
                <span className="font-mono text-[12px] text-[var(--color-secondary)]">
                  {formatNumber(customWindow)} tokens
                </span>
              </span>
              <input
                type="range"
                min={CUSTOM_MIN}
                max={CUSTOM_MAX}
                step={500}
                value={customWindow}
                onChange={(event) => setCustomWindow(Number(event.target.value))}
                className="w-full accent-[var(--color-foreground)]"
              />
            </label>
          ) : null}
        </Panel>

        <Panel
          icon={Layers}
          title={`4. How the ${formatWindow(selected.size)} window is used`}
          hint="Each color is one part of the prompt. Anything past the end of the bar gets cut off."
        >
          <BudgetBar budget={budget} textTokens={textTokens} windowSize={selected.size} />
        </Panel>

        <Panel
          icon={Scissors}
          title="5. What the model actually sees"
          hint="If the prompt is too big, the end of your text is cut off. The model never reads that part."
        >
          {droppedTokens <= 0 ? (
            <p className="rounded-lg border border-emerald-400/30 bg-emerald-400/5 p-3 text-[13px] leading-relaxed text-[var(--color-foreground)]">
              Everything fits. The model sees all {formatNumber(textTokens)} tokens
              of your text, with {formatNumber(selected.size - totalTokens)} tokens
              to spare.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-[13px] leading-relaxed text-[var(--color-foreground)]">
                The model sees the first{" "}
                <strong>{formatNumber(visibleTokens)}</strong> tokens of your text.
                The last <strong className="text-[#ffb4a8]">{formatNumber(droppedTokens)}</strong>{" "}
                tokens ({Math.round((droppedTokens / Math.max(textTokens, 1)) * 100)}%)
                never reach it.
              </p>
              <div className="max-h-80 overflow-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-3 font-mono text-[12px] leading-relaxed whitespace-pre-wrap">
                <span className="text-[var(--color-secondary)]">
                  {visibleText.length > CUT_PREVIEW_CHARS ? "…" : ""}
                  {visibleText.slice(-CUT_PREVIEW_CHARS)}
                </span>
                <span className="my-2 flex items-center gap-2 font-sans text-[11.5px] font-medium text-[#ffb4a8]">
                  <Scissors size={12} />
                  Cut here — everything below is dropped
                  <span className="h-px flex-1 border-t border-dashed border-[#d96b5f]/60" />
                </span>
                <span className="text-[var(--color-muted)] line-through decoration-[#d96b5f]/50">
                  {hiddenText.slice(0, CUT_PREVIEW_CHARS)}
                  {hiddenText.length > CUT_PREVIEW_CHARS * 2 ? "\n\n…\n\n" : ""}
                  {hiddenText.length > CUT_PREVIEW_CHARS * 2
                    ? hiddenText.slice(-Math.min(220, hiddenText.length))
                    : hiddenText.slice(CUT_PREVIEW_CHARS)}
                </span>
              </div>
              {keyFactHidden ? (
                <p className="flex items-start gap-2 rounded-lg border border-amber-400/40 bg-amber-400/5 p-3 text-[13px] leading-relaxed text-[var(--color-foreground)]">
                  <TriangleAlert size={15} className="mt-0.5 shrink-0 text-amber-400" />
                  <span>
                    The key fact (&ldquo;refund within 45 days&rdquo;) was cut off.
                    Ask this model about refunds and it cannot answer. It may guess instead.
                  </span>
                </p>
              ) : null}
            </div>
          )}
        </Panel>

        <Panel
          icon={Layers}
          title="How RAG avoids this"
          hint="Instead of sending the whole document, RAG sends only the few chunks that answer the question."
        >
          <div className="grid gap-2 sm:grid-cols-2">
            <CompareCard
              title="Send the whole document"
              tokens={totalTokens}
              windowSize={selected.size}
            />
            <CompareCard
              title={`RAG: send the top ${RAG_CHUNKS} chunks`}
              tokens={ragTokens}
              windowSize={selected.size}
            />
          </div>
          <p className="text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
            With RAG the prompt stays around {formatNumber(ragTokens)} tokens however
            long the document is — small enough for every window above, and
            cheaper and faster too. Bigger windows help, but they don&apos;t
            replace retrieval.
          </p>
          <Link
            href="/ai-lab/rag-explorer"
            className="inline-flex w-fit items-center gap-1.5 text-[13px] font-medium text-[var(--color-foreground)] underline-offset-4 hover:underline"
          >
            Next: see RAG pick the chunks in the RAG Explorer
            <ArrowRight size={14} />
          </Link>
        </Panel>
      </div>
    </div>
  );
}

function BudgetBar({
  budget,
  textTokens,
  windowSize,
}: {
  budget: Budget;
  textTokens: number;
  windowSize: number;
}) {
  const parts = [
    ...BUDGET_PARTS.map((part) => ({
      label: part.label,
      tokens: budget[part.key],
      color: part.color,
    })),
    { label: "Your text", tokens: textTokens, color: "bg-[var(--color-foreground)]/80" },
  ];
  const total = parts.reduce((sum, part) => sum + part.tokens, 0);
  // Scale so the window edge is visible even when the prompt overflows it.
  const scale = Math.max(total, windowSize);
  const windowEdgePct = (windowSize / scale) * 100;
  const overflow = Math.max(0, total - windowSize);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative pt-5">
        <span
          className={cn(
            "absolute top-0 whitespace-nowrap text-[11px] font-medium text-[var(--color-secondary)]",
            windowEdgePct > 35 ? "-translate-x-full pr-1" : "pl-1"
          )}
          style={{ left: `${windowEdgePct}%` }}
        >
          Window ends · {formatWindow(windowSize)}
        </span>
        <div className="flex h-6 w-full overflow-hidden rounded-md bg-[var(--color-surface-3)]">
          {parts.map((part) => (
            <span
              key={part.label}
              className={cn("h-full", part.color)}
              style={{ width: `${(part.tokens / scale) * 100}%` }}
              title={`${part.label}: ${formatNumber(part.tokens)} tokens`}
            />
          ))}
        </div>
        <span
          className="absolute bottom-0 top-4 w-0.5 bg-[#ffb4a8]"
          style={{ left: `calc(${windowEdgePct}% - 1px)` }}
          aria-hidden
        />
        {overflow > 0 ? (
          <span
            className="absolute bottom-0 h-6 border-l border-dashed border-[#d96b5f]"
            style={{
              left: `${windowEdgePct}%`,
              right: 0,
              backgroundImage:
                "repeating-linear-gradient(135deg, rgba(217,107,95,0.35) 0 4px, transparent 4px 8px)",
            }}
            aria-hidden
          />
        ) : null}
      </div>
      <ul className="grid gap-1.5 sm:grid-cols-2">
        {parts.map((part) => (
          <li key={part.label} className="flex items-center justify-between gap-2 text-[12px]">
            <span className="flex items-center gap-2 text-[var(--color-secondary)]">
              <span className={cn("h-2.5 w-2.5 rounded-sm", part.color)} />
              {part.label}
            </span>
            <span className="font-mono text-[var(--color-foreground)]">
              {formatNumber(part.tokens)}
            </span>
          </li>
        ))}
      </ul>
      <p
        className={cn(
          "text-[12.5px] leading-relaxed",
          overflow > 0 ? "text-[#ffb4a8]" : "text-[var(--color-secondary)]"
        )}
      >
        {overflow > 0
          ? `${formatNumber(total)} tokens in a ${formatNumber(windowSize)}-token window: ${formatNumber(overflow)} tokens don't fit (striped area).`
          : `${formatNumber(total)} of ${formatNumber(windowSize)} tokens used.`}
      </p>
    </div>
  );
}

function CompareCard({
  title,
  tokens,
  windowSize,
}: {
  title: string;
  tokens: number;
  windowSize: number;
}) {
  const fits = tokens <= windowSize;
  return (
    <div className="flex flex-col gap-2 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] p-3">
      <span className="text-[12.5px] font-medium text-[var(--color-foreground)]">{title}</span>
      <span className="font-mono text-[18px] text-[var(--color-foreground)]">
        {formatNumber(tokens)}
        <span className="ml-1 font-sans text-[12px] text-[var(--color-muted)]">tokens</span>
      </span>
      <span
        className={cn(
          "w-fit rounded px-1.5 py-0.5 text-[11px] font-medium",
          fits ? "bg-emerald-400/10 text-emerald-300" : "bg-[#3a221f] text-[#ffb4a8]"
        )}
      >
        {fits ? `Fits in ${formatWindow(windowSize)}` : `Too big for ${formatWindow(windowSize)}`}
      </span>
    </div>
  );
}

function Panel({
  icon: Icon,
  title,
  hint,
  children,
}: {
  icon: React.ComponentType<{ size?: number }>;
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
          <h2 className="text-[14px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">
            {title}
          </h2>
          <p className="text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
            {hint}
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}

function ChipButton({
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
        "inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-[12px] transition-colors",
        active
          ? "border-[var(--color-border-strong)] bg-[var(--color-surface-3)] text-[var(--color-foreground)]"
          : "border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]"
      )}
    >
      {children}
    </button>
  );
}

function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2 py-1.5">
      <p className="text-[11px] uppercase tracking-[0.08em] text-[var(--color-muted)]">
        {label}
      </p>
      <p className="font-mono text-[12.5px] font-medium text-[var(--color-foreground)]">
        {value}
      </p>
    </div>
  );
}
