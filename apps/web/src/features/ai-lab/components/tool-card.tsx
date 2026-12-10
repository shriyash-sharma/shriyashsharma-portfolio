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

/** One accent color per tool, used for its step number and icon. */
const TOOL_ACCENTS: Record<string, string> = {
  "embedding-visualizer": "#0ea5e9",
  "semantic-search-playground": "#8b5cf6",
  "context-window-visualizer": "#f59e0b",
  "rag-explorer": "#10b981",
  "vector-search-explorer": "#f43f5e",
  "prompt-engineering-lab": "#6366f1",
  "ai-agent-simulator": "#f97316",
};

const FALLBACK_ACCENT = "#71717a";

/**
 * A single AI Lab tool card. Available tools link to their route and show
 * their step in the learning path plus what the visitor will learn.
 */
export function ToolCard({ tool, href, isStart = false }: ToolCardProps) {
  const Icon = tool.icon;
  const accent = TOOL_ACCENTS[tool.slug] ?? FALLBACK_ACCENT;

  return (
    <Link
      href={href}
      aria-label={`Open ${tool.title}`}
      style={
        {
          "--acc": accent,
          // Accent mixed toward the foreground color: darker on the light theme,
          // lighter on the dark theme, so text-size uses keep their contrast.
          "--acc-text": `color-mix(in srgb, ${accent} 68%, var(--color-foreground))`,
        } as React.CSSProperties
      }
      className={cn(
        "h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30 focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-background)]",
        isStart && "sm:col-span-2"
      )}
    >
      <div
        className={cn(
          "group relative flex h-full flex-col gap-5 rounded-2xl border p-5 sm:p-6",
          "bg-[var(--color-surface)] transition-[border-color,background-color] duration-200 ease-out",
          "hover:border-[var(--acc)] hover:bg-[var(--color-surface-2)]",
          isStart
            ? "border-[var(--color-border-strong)]"
            : "border-[var(--color-border)]"
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            {tool.step ? (
              <span
                className="text-[44px] font-bold leading-none tracking-[-0.04em] tabular-nums text-[var(--acc-text)]"
                aria-hidden
              >
                {tool.step}
              </span>
            ) : null}
            {isStart ? (
              <span className="rounded-full border border-[color-mix(in_srgb,var(--acc)_40%,transparent)] bg-[color-mix(in_srgb,var(--acc)_14%,transparent)] px-2.5 py-1 text-[12px] font-semibold text-[var(--color-foreground)]">
                Start here
              </span>
            ) : null}
          </div>
          <span
            className="flex h-11 w-11 items-center justify-center rounded-xl border border-[color-mix(in_srgb,var(--acc)_30%,transparent)] bg-[color-mix(in_srgb,var(--acc)_12%,transparent)] text-[var(--acc-text)]"
            aria-hidden
          >
            <Icon size={20} />
          </span>
        </div>

        <div className="flex flex-col gap-1.5">
          <h3 className="text-[19px] !font-bold tracking-[-0.015em] text-[var(--color-foreground)]">
            {tool.title}
          </h3>
          <p className="text-[13.5px] font-medium text-[var(--color-foreground)]">
            {tool.tagline}
          </p>
          <p className="mt-1 max-w-2xl text-[13px] leading-relaxed text-[var(--color-secondary)]">
            {tool.description}
          </p>
        </div>

        {tool.learn ? (
          <p className="rounded-r-lg border-l-[3px] border-[var(--acc)] bg-[var(--color-surface-2)] px-3.5 py-2.5 text-[12.5px] leading-relaxed text-[var(--color-foreground)]">
            <span className="font-semibold">You&apos;ll learn: </span>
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

        <span className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[var(--color-foreground)]">
          Open tool
          <ArrowRight
            size={14}
            className="transition-transform duration-200 group-hover:translate-x-1"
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
    <li className="flex items-start gap-3 rounded-lg border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface)]/40 p-3.5">
      <span
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-muted)]"
        aria-hidden
      >
        <Icon size={15} />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[13.5px] font-semibold text-[var(--color-foreground)]">
          {tool.title}
        </span>
        <span className="text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
          {tool.tagline}
        </span>
      </span>
    </li>
  );
}
