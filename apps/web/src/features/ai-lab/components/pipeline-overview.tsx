import {
  Boxes,
  Database,
  Layers,
  type LucideIcon,
  ListOrdered,
  MessageCircleQuestion,
  Search,
  Sparkles,
  Terminal,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";

type Stage = {
  label: string;
  icon: LucideIcon;
  /** DOM id of the matching step card in the results view. */
  anchor: string;
  /** Short status line shown while the pipeline is running. */
  runningMessage: string;
};

/**
 * The eight stages of the RAG pipeline, in order. Each stage maps 1:1 to a
 * step card in `ResultsView` (step number = index + 1).
 */
export const RAG_PIPELINE_STAGES: Stage[] = [
  {
    label: "Question",
    icon: MessageCircleQuestion,
    anchor: "rag-step-query",
    runningMessage: "Reading your question…",
  },
  {
    label: "Chunking",
    icon: Layers,
    anchor: "rag-step-chunking",
    runningMessage: "Cutting your text into small pieces…",
  },
  {
    label: "Embeddings",
    icon: Boxes,
    anchor: "rag-step-embeddings",
    runningMessage: "Turning each piece into numbers that capture its meaning…",
  },
  {
    label: "Indexing",
    icon: Database,
    anchor: "rag-step-indexing",
    runningMessage: "Storing the vectors so they can be searched…",
  },
  {
    label: "Vector Search",
    icon: Search,
    anchor: "rag-step-search",
    runningMessage: "Comparing your question with every piece…",
  },
  {
    label: "Retrieved Chunks",
    icon: ListOrdered,
    anchor: "rag-step-retrieved",
    runningMessage: "Picking the best-matching pieces…",
  },
  {
    label: "Prompt",
    icon: Terminal,
    anchor: "rag-step-prompt",
    runningMessage: "Building the prompt for the AI…",
  },
  {
    label: "Answer",
    icon: Sparkles,
    anchor: "rag-step-answer",
    runningMessage: "Writing the grounded answer…",
  },
];

export const RAG_PIPELINE_LAST_STAGE = RAG_PIPELINE_STAGES.length - 1;

type PipelineOverviewProps = {
  /** 0-based index of the active stage, or -1 for idle. */
  activeStage?: number;
  /** Every stage is complete (after a successful run). */
  complete?: boolean;
  /** Render each stage as a link that jumps to its step card. */
  linkable?: boolean;
  className?: string;
};

/**
 * Compact visual map of the RAG pipeline. Rendered above the step cards so users
 * always see the whole flow before drilling into each stage. After a run, each
 * stage links to its step card.
 */
export function PipelineOverview({
  activeStage = -1,
  complete = false,
  linkable = false,
  className,
}: PipelineOverviewProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5",
        className
      )}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-[var(--color-muted)]">
          Pipeline overview · {RAG_PIPELINE_STAGES.length} steps
        </span>
        {linkable ? (
          <span className="text-[11px] text-[var(--color-muted)]">
            Click a step to jump to it
          </span>
        ) : null}
      </div>
      <ol className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-2">
        {RAG_PIPELINE_STAGES.map((stage, index) => {
          const Icon = stage.icon;
          const isActive = !complete && index === activeStage;
          const isDone = complete || (activeStage >= 0 && index < activeStage);
          const pillClassName = cn(
            "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-medium transition-colors",
            isActive
              ? "border-[var(--color-border-strong)] bg-[var(--color-surface-3)] text-[var(--color-foreground)]"
              : isDone
                ? "border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-secondary)]"
                : "border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)]",
            linkable &&
              "hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]"
          );
          const pillContent = (
            <>
              {isActive ? (
                <span className="h-3 w-3 animate-spin rounded-full border-2 border-[var(--color-border-strong)] border-t-[var(--color-foreground)]" />
              ) : (
                <Icon size={13} />
              )}
              <span className="font-mono text-[10.5px] text-[var(--color-muted)]">
                {index + 1}
              </span>
              {stage.label}
            </>
          );
          return (
            <li
              key={stage.label}
              className="flex items-center gap-1.5"
              aria-current={isActive ? "step" : undefined}
            >
              {linkable ? (
                <a href={`#${stage.anchor}`} className={pillClassName}>
                  {pillContent}
                </a>
              ) : (
                <div className={pillClassName}>{pillContent}</div>
              )}
              {index < RAG_PIPELINE_STAGES.length - 1 ? (
                <span className="text-[var(--color-muted)]" aria-hidden>
                  →
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
