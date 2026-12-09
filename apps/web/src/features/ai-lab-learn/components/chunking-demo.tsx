"use client";

import { useMemo, useState } from "react";

/** Cut a sample text into chunks and show where each chunk starts and ends. */

const SAMPLE = `Our office is open Monday to Friday, 9am to 6pm. On public holidays the office is closed. Refunds are accepted within 30 days of purchase. To ask for a refund, email support with your order number. Refunds go back to the card you paid with. They usually show up in 5 to 7 working days. Gift cards cannot be refunded. If your item arrives broken, send us a photo within 48 hours and we will ship a new one for free.`;

const COLORS = [
  "bg-sky-500/15 border-sky-500/40",
  "bg-amber-500/15 border-amber-500/40",
  "bg-emerald-500/15 border-emerald-500/40",
  "bg-fuchsia-500/15 border-fuchsia-500/40",
  "bg-rose-500/15 border-rose-500/40",
];

type Chunk = { start: number; end: number; text: string };

function makeChunks(text: string, size: number, overlap: number): Chunk[] {
  const chunks: Chunk[] = [];
  let start = 0;
  while (start < text.length && chunks.length < 60) {
    let end = Math.min(text.length, start + size);
    // Try to end on a space so words are not cut in half.
    if (end < text.length) {
      const space = text.lastIndexOf(" ", end);
      if (space > start + size * 0.6) end = space;
    }
    chunks.push({ start, end, text: text.slice(start, end).trim() });
    if (end >= text.length) break;
    start = Math.max(start + 1, end - overlap);
    // Start the next chunk at a word boundary too.
    const nextSpace = text.indexOf(" ", start);
    if (overlap > 0 && nextSpace > -1 && nextSpace < end) start = nextSpace + 1;
  }
  return chunks;
}

export function ChunkingDemo() {
  const [size, setSize] = useState(120);
  const [overlap, setOverlap] = useState(20);
  const safeOverlap = Math.min(overlap, size - 20);
  const chunks = useMemo(() => makeChunks(SAMPLE, size, safeOverlap), [size, safeOverlap]);

  const refundFact = "Refunds go back to the card you paid with. They usually show up in 5 to 7 working days.";
  const factStart = SAMPLE.indexOf(refundFact);
  const factEnd = factStart + refundFact.length;
  const wholeFactChunk = chunks.findIndex((c) => c.start <= factStart && c.end >= factEnd);

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-[13px] text-[var(--color-secondary)]">
          <span>
            Chunk size: <strong className="text-[var(--color-foreground)]">{size} characters</strong>
          </span>
          <input
            type="range"
            min={60}
            max={300}
            step={10}
            value={size}
            onChange={(event) => setSize(Number(event.target.value))}
            className="w-full"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-[13px] text-[var(--color-secondary)]">
          <span>
            Overlap: <strong className="text-[var(--color-foreground)]">{safeOverlap} characters</strong>
          </span>
          <input
            type="range"
            min={0}
            max={80}
            step={5}
            value={overlap}
            onChange={(event) => setOverlap(Number(event.target.value))}
            className="w-full"
          />
        </label>
      </div>

      <p className="text-[13px] leading-relaxed text-[var(--color-secondary)]" aria-live="polite">
        {chunks.length} chunks. Question: <em>&ldquo;How long does a refund take?&rdquo;</em>{" "}
        {wholeFactChunk >= 0 ? (
          <span className="text-emerald-600 dark:text-emerald-400">
            Chunk {wholeFactChunk + 1} holds the full answer, so search can find it in one piece.
          </span>
        ) : (
          <span className="text-rose-600 dark:text-rose-400">
            The answer is split across two chunks. Search may return only half of it.
          </span>
        )}
      </p>

      <ol className="flex flex-col gap-2">
        {chunks.map((chunk, index) => (
          <li
            key={`${chunk.start}-${chunk.end}`}
            className={`rounded-lg border px-3 py-2 text-[13px] leading-relaxed text-[var(--color-foreground)] ${COLORS[index % COLORS.length]}`}
          >
            <span className="mr-2 font-mono text-[11px] text-[var(--color-muted)]">#{index + 1}</span>
            {chunk.text}
          </li>
        ))}
      </ol>
    </div>
  );
}
