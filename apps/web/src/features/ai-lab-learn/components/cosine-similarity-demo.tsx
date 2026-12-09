"use client";

import { useState } from "react";

/** Two arrows on a circle. Move the sliders and watch the cosine score change. */

const SIZE = 240;
const CENTER = SIZE / 2;
const RADIUS = 92;

function toPoint(angleDeg: number, length = RADIUS) {
  const rad = (angleDeg * Math.PI) / 180;
  return { x: CENTER + Math.cos(rad) * length, y: CENTER - Math.sin(rad) * length };
}

function describe(score: number) {
  if (score > 0.9) return "Almost the same direction. In search, these would be a very close match.";
  if (score > 0.6) return "Pointing a similar way. The meanings are related.";
  if (score > 0.2) return "Only a little in common. A weak match.";
  if (score > -0.2) return "About a right angle apart. The meanings are unrelated.";
  return "Pointing away from each other. In real text embeddings, scores this low are rare.";
}

export function CosineSimilarityDemo() {
  const [angleA, setAngleA] = useState(30);
  const [angleB, setAngleB] = useState(70);

  const diff = Math.abs(angleA - angleB) % 360;
  const between = diff > 180 ? 360 - diff : diff;
  const score = Math.cos((between * Math.PI) / 180);
  const a = toPoint(angleA);
  const b = toPoint(angleB);
  const ax = Math.cos((angleA * Math.PI) / 180);
  const ay = Math.sin((angleA * Math.PI) / 180);
  const bx = Math.cos((angleB * Math.PI) / 180);
  const by = Math.sin((angleB * Math.PI) / 180);

  return (
    <div className="flex flex-col gap-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center sm:p-5">
      <svg
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        className="mx-auto h-auto w-full max-w-[240px] shrink-0"
        role="img"
        aria-label={`Two arrows ${Math.round(between)} degrees apart. Cosine similarity ${score.toFixed(2)}.`}
      >
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke="var(--color-border)"
          strokeDasharray="3 4"
        />
        <line x1={CENTER - RADIUS - 10} y1={CENTER} x2={CENTER + RADIUS + 10} y2={CENTER} stroke="var(--color-border)" />
        <line x1={CENTER} y1={CENTER - RADIUS - 10} x2={CENTER} y2={CENTER + RADIUS + 10} stroke="var(--color-border)" />
        <line x1={CENTER} y1={CENTER} x2={a.x} y2={a.y} stroke="#38bdf8" strokeWidth={4} strokeLinecap="round" />
        <circle cx={a.x} cy={a.y} r={6} fill="#38bdf8" />
        <line x1={CENTER} y1={CENTER} x2={b.x} y2={b.y} stroke="#f59e0b" strokeWidth={4} strokeLinecap="round" />
        <circle cx={b.x} cy={b.y} r={6} fill="#f59e0b" />
        <text x={a.x + (a.x >= CENTER ? 8 : -18)} y={a.y - 8} fontSize={14} fill="#38bdf8" fontWeight={600}>A</text>
        <text x={b.x + (b.x >= CENTER ? 8 : -18)} y={b.y - 8} fontSize={14} fill="#f59e0b" fontWeight={600}>B</text>
      </svg>

      <div className="flex min-w-0 flex-1 flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-[13px] text-[var(--color-secondary)]">
          <span>
            <span className="font-medium text-sky-500">Arrow A</span> direction: {angleA}°
          </span>
          <input
            type="range"
            min={0}
            max={359}
            value={angleA}
            onChange={(event) => setAngleA(Number(event.target.value))}
            className="w-full accent-sky-500"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-[13px] text-[var(--color-secondary)]">
          <span>
            <span className="font-medium text-amber-500">Arrow B</span> direction: {angleB}°
          </span>
          <input
            type="range"
            min={0}
            max={359}
            value={angleB}
            onChange={(event) => setAngleB(Number(event.target.value))}
            className="w-full accent-amber-500"
          />
        </label>

        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-3">
          <p className="text-[12px] text-[var(--color-muted)]">
            Angle between them: {Math.round(between)}°
          </p>
          <p className="mt-1 text-[22px] font-medium tabular-nums text-[var(--color-foreground)]" aria-live="polite">
            Cosine similarity: {score.toFixed(2)}
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-[var(--color-secondary)]">
            {describe(score)}
          </p>
        </div>

        <p className="text-[12.5px] leading-relaxed text-[var(--color-muted)]">
          The math: A = ({ax.toFixed(2)}, {ay.toFixed(2)}), B = ({bx.toFixed(2)},{" "}
          {by.toFixed(2)}). Multiply the matching numbers and add them up:{" "}
          {ax.toFixed(2)} × {bx.toFixed(2)} + {ay.toFixed(2)} × {by.toFixed(2)} ={" "}
          {(ax * bx + ay * by).toFixed(2)}. Both arrows have length 1, so that sum is the score.
        </p>
      </div>
    </div>
  );
}
