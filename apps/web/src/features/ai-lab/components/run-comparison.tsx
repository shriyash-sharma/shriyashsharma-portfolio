import { GitCompareArrows } from "lucide-react";
import type { RagExplorerResponse } from "@/lib/api/contracts/ai-lab";

type Row = { label: string; before: string; after: string; changed: boolean };

function pct(score: number | undefined): string {
  return typeof score === "number" ? `${Math.round(score * 100)}%` : "—";
}

/**
 * "Compared with your last run": shows what changed after the visitor tweaks
 * chunk size, overlap or top-k (or asks a new question) and re-runs, plus a
 * one-line takeaway so the effect of each setting is easy to see.
 */
export function RunComparison({
  previous,
  current,
}: {
  previous: RagExplorerResponse | null;
  current: RagExplorerResponse;
}) {
  if (!previous) return null;

  const rows: Row[] = [
    {
      label: "Chunk size",
      before: `${previous.chunk_size} chars`,
      after: `${current.chunk_size} chars`,
      changed: previous.chunk_size !== current.chunk_size,
    },
    {
      label: "Overlap",
      before: `${previous.chunk_overlap} chars`,
      after: `${current.chunk_overlap} chars`,
      changed: previous.chunk_overlap !== current.chunk_overlap,
    },
    {
      label: "Chunks retrieved",
      before: String(previous.retrieved.length),
      after: String(current.retrieved.length),
      changed: previous.retrieved.length !== current.retrieved.length,
    },
    {
      label: "Total chunks",
      before: String(previous.chunks.length),
      after: String(current.chunks.length),
      changed: previous.chunks.length !== current.chunks.length,
    },
    {
      label: "Best match",
      before: pct(previous.retrieved[0]?.score),
      after: pct(current.retrieved[0]?.score),
      changed:
        pct(previous.retrieved[0]?.score) !== pct(current.retrieved[0]?.score),
    },
    {
      label: "Prompt size",
      before: `${previous.prompt.total_chars.toLocaleString()} ch`,
      after: `${current.prompt.total_chars.toLocaleString()} ch`,
      changed: previous.prompt.total_chars !== current.prompt.total_chars,
    },
  ];

  const sameQuestion = previous.query.trim() === current.query.trim();
  const changedRows = rows.filter((row) => row.changed);
  // A plain re-run (e.g. "Try again") has nothing to compare.
  if (sameQuestion && changedRows.length === 0) return null;

  return (
    <section
      className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5"
      aria-label="Compared with your last run"
    >
      <header className="flex items-center gap-2">
        <GitCompareArrows size={15} className="text-[var(--color-muted)]" />
        <h2 className="text-[14px] font-medium text-[var(--color-foreground)]">
          Compared with your last run
        </h2>
      </header>
      {!sameQuestion ? (
        <p className="mt-1.5 text-[12.5px] text-[var(--color-secondary)]">
          You asked a different question, so the retrieved chunks are expected
          to change.
        </p>
      ) : null}
      {changedRows.length === 0 ? null : (
        <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
          {changedRows.map((row) => (
            <li
              key={row.label}
              className="flex items-center justify-between gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-1.5 text-[12.5px]"
            >
              <span className="text-[var(--color-secondary)]">{row.label}</span>
              <span className="font-mono text-[12px] text-[var(--color-foreground)]">
                {row.before} → {row.after}
              </span>
            </li>
          ))}
        </ul>
      )}
      <Takeaway previous={previous} current={current} />
    </section>
  );
}

function Takeaway({
  previous,
  current,
}: {
  previous: RagExplorerResponse;
  current: RagExplorerResponse;
}) {
  let text: string | null = null;
  if (current.chunk_size < previous.chunk_size) {
    text =
      "Smaller chunks: more, narrower pieces. Retrieval gets more precise, but each piece carries less surrounding context.";
  } else if (current.chunk_size > previous.chunk_size) {
    text =
      "Bigger chunks: fewer, broader pieces. Each one keeps more context, but may also pull in text that isn't about your question.";
  } else if (current.retrieved.length > previous.retrieved.length) {
    text =
      "Retrieving more chunks gives the AI more evidence, but also a bigger prompt and more chance of off-topic text.";
  } else if (current.retrieved.length < previous.retrieved.length) {
    text =
      "Retrieving fewer chunks keeps the prompt small and focused, but the answer can miss details found in lower-ranked chunks.";
  } else if (current.chunk_overlap !== previous.chunk_overlap) {
    text =
      "Overlap repeats text between neighbouring chunks, so an idea split at a boundary still appears whole in one chunk.";
  }
  if (!text) return null;
  return (
    <p className="mt-3 text-[12.5px] leading-relaxed text-[var(--color-foreground)]">
      {text}
    </p>
  );
}
