import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { AiLabTool } from "@/lib/ai-lab/tools";

type ToolCardProps = {
  tool: AiLabTool;
  href: string;
  /** Highlight this card as the place to start. */
  isStart?: boolean;
};

/**
 * A single AI Lab tool card. Available tools link to their route and show
 * their step in the learning path plus what the visitor will learn.
 */
export function ToolCard({ tool, href, isStart = false }: ToolCardProps) {
  const Icon = tool.icon;

  return (
    <Link
      href={href}
      aria-label={`Open ${tool.title}`}
      className="h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]"
    >
      <div
        className={cn(
          "group relative flex h-full flex-col gap-4 rounded-xl border p-5 sm:p-6",
          "bg-[var(--color-surface)] transition-[border-color,background-color] duration-200 ease-out",
          "hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-2)]",
          isStart
            ? "border-[var(--color-border-strong)]"
            : "border-[var(--color-border)]"
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-foreground)]"
            aria-hidden
          >
            <Icon size={18} />
          </span>
          {tool.step ? (
            <span
              className={cn(
                "rounded-full border px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.1em]",
                isStart
                  ? "border-[var(--color-border-strong)] bg-[var(--color-surface-3)] text-[var(--color-foreground)]"
                  : "border-[var(--color-border)] text-[var(--color-secondary)]"
              )}
            >
              {isStart ? `Step ${tool.step} · Start here` : `Step ${tool.step}`}
            </span>
          ) : null}
        </div>

        <div className="flex flex-col gap-1.5">
          <h3 className="text-[16px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">
            {tool.title}
          </h3>
          <p className="text-[12.5px] font-medium text-[var(--color-secondary)]">
            {tool.tagline}
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-[var(--color-secondary)]">
            {tool.description}
          </p>
        </div>

        {tool.learn ? (
          <p className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3 py-2 text-[12.5px] leading-relaxed text-[var(--color-foreground)]">
            <span className="font-medium">You&apos;ll learn: </span>
            {tool.learn}
          </p>
        ) : null}

        <div className="mt-auto flex flex-wrap gap-1.5">
          {tool.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2 py-0.5 text-[11px] text-[var(--color-secondary)]"
            >
              {tag}
            </span>
          ))}
        </div>

        <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--color-foreground)]">
          Open tool
          <ArrowRight
            size={14}
            className="transition-transform duration-200 group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </Link>
  );
}

/** Compact, non-interactive row item for tools that are not live yet. */
export function ComingSoonItem({ tool }: { tool: AiLabTool }) {
  const Icon = tool.icon;
  return (
    <li className="flex items-start gap-3 rounded-lg border border-dashed border-[var(--color-border)] bg-[var(--color-surface)]/40 p-3.5">
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-muted)]"
        aria-hidden
      >
        <Icon size={15} />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[13.5px] font-medium text-[var(--color-foreground)]">
          {tool.title}
        </span>
        <span className="text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
          {tool.tagline}
        </span>
      </span>
    </li>
  );
}
