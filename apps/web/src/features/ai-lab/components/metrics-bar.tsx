"use client";

import * as React from "react";
import { cn } from "@/lib/utils/cn";
import type { RagExplorerResponse } from "@/lib/api/contracts/ai-lab";

type Metric = {
  label: string;
  value: string;
  emphasis?: boolean;
  /** Long values (model names) wrap instead of being cut off. */
  wrap?: boolean;
};

/**
 * Summary of the run's numbers. Shows three key figures by default so the
 * answer and the steps stay close together; the rest are one click away.
 */
export function MetricsBar({ result }: { result: RagExplorerResponse }) {
  const [showAll, setShowAll] = React.useState(false);

  const totalMs =
    result.embedding.generation_ms +
    result.vector_search.search_ms +
    result.answer.response_ms;

  const keyMetrics: Metric[] = [
    { label: "Chunks", value: String(result.chunks.length) },
    { label: "Retrieved", value: String(result.retrieved.length) },
    {
      label: "Total time",
      value: `${Math.round(totalMs)} ms`,
      emphasis: true,
    },
  ];

  const moreMetrics: Metric[] = [
    {
      label: "Embedding model",
      value: shortModel(result.embedding.model),
      wrap: true,
    },
    { label: "Dimensions", value: String(result.embedding.dimensions) },
    {
      label: "Prompt size",
      value: `${result.prompt.total_chars.toLocaleString()} ch`,
    },
    { label: "Embed time", value: `${Math.round(result.embedding.generation_ms)} ms` },
    { label: "Search time", value: `${result.vector_search.search_ms.toFixed(1)} ms` },
    {
      label: "Generation",
      value: `${Math.round(result.answer.response_ms)} ms`,
    },
  ];

  const metrics = showAll ? [...keyMetrics, ...moreMetrics] : keyMetrics;

  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-3 gap-2">
        {metrics.map((metric) => (
          <div
            key={metric.label}
            className={cn(
              "rounded-lg border p-2.5",
              metric.emphasis
                ? "border-[var(--color-border-strong)] bg-[var(--color-surface-3)]"
                : "border-[var(--color-border)] bg-[var(--color-surface-2)]"
            )}
          >
            <span className="block text-[11px] font-medium uppercase tracking-[0.08em] text-[var(--color-secondary)]">
              {metric.label}
            </span>
            <span
              className={cn(
                "mt-1 block text-[13px] font-medium text-[var(--color-foreground)]",
                metric.wrap ? "break-words" : "truncate"
              )}
              title={metric.value}
            >
              {metric.value}
            </span>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => setShowAll((previous) => !previous)}
        aria-expanded={showAll}
        className="self-start text-[12px] font-medium text-[var(--color-secondary)] underline-offset-2 transition-colors hover:text-[var(--color-foreground)] hover:underline"
      >
        {showAll ? "Show fewer numbers" : `Show all ${keyMetrics.length + moreMetrics.length} numbers`}
      </button>
    </div>
  );
}

function shortModel(model: string): string {
  const slash = model.lastIndexOf("/");
  return slash >= 0 ? model.slice(slash + 1) : model;
}
