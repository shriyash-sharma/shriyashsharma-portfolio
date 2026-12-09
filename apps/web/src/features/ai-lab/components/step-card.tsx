import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils/cn";

type StepCardProps = {
  step: number;
  title: string;
  icon: LucideIcon;
  /** DOM id so the pipeline overview can link to this step. */
  id?: string;
  /** One plain-English sentence explaining the step for beginners. */
  plain?: string;
  /** One-line technical summary shown under the title. */
  summary?: string;
  /** Deeper "what / why" explainer, collapsed behind "Learn more". */
  explainer?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
};

/**
 * Presentational wrapper for one stage of the RAG pipeline. Renders a numbered
 * header, an icon, a plain-English one-liner, an optional collapsible
 * explainer, and the step's data.
 */
export function StepCard({
  step,
  title,
  icon: Icon,
  id,
  plain,
  summary,
  explainer,
  children,
  className,
}: StepCardProps) {
  return (
    <section
      id={id}
      className={cn(
        "relative scroll-mt-24 rounded-xl border border-[var(--color-border)]",
        "bg-[var(--color-surface)] p-5 sm:p-6",
        className
      )}
      aria-label={`Step ${step}: ${title}`}
    >
      <header className="flex items-start gap-3">
        <span
          className={cn(
            "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
            "border border-[var(--color-border)] bg-[var(--color-surface-2)]",
            "text-[var(--color-foreground)]"
          )}
          aria-hidden
        >
          <Icon size={16} />
        </span>
        <div className="flex flex-col gap-0.5">
          <span className="text-[10.5px] font-medium uppercase tracking-[0.14em] text-[var(--color-muted)]">
            Step {step}
          </span>
          <h3 className="text-[15px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">
            {title}
          </h3>
          {plain ? (
            <p className="text-[13.5px] leading-relaxed text-[var(--color-foreground)]">
              {plain}
            </p>
          ) : null}
          {summary ? (
            <p className="text-[12px] text-[var(--color-muted)]">{summary}</p>
          ) : null}
        </div>
      </header>

      {explainer ? (
        <details className="group mt-4 rounded-lg border border-dashed border-[var(--color-border)] bg-[var(--color-surface-2)]/50">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3.5 py-2.5">
            <span className="text-[10.5px] font-medium uppercase tracking-[0.12em] text-[var(--color-muted)]">
              Learn more: what &amp; why
            </span>
            <span
              className="text-[11px] text-[var(--color-muted)] transition-transform group-open:rotate-90"
              aria-hidden
            >
              ›
            </span>
          </summary>
          <div className="space-y-1.5 border-t border-dashed border-[var(--color-border)] px-3.5 py-3 text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
            {explainer}
          </div>
        </details>
      ) : null}

      {children ? <div className="mt-4">{children}</div> : null}
    </section>
  );
}

/** Vertical connector with a down arrow rendered between step cards. */
export function StepConnector() {
  return (
    <div className="flex justify-center py-2" aria-hidden>
      <div className="flex flex-col items-center gap-1">
        <span className="h-5 w-px bg-[var(--color-border-strong)]" />
        <svg
          width="14"
          height="9"
          viewBox="0 0 14 9"
          fill="none"
          className="text-[var(--color-muted)]"
        >
          <path
            d="M1 1L7 7L13 1"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}
