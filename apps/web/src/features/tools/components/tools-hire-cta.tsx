"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { siteConfig } from "@/lib/constants/site";
import { trackEvent } from "@/lib/analytics/ga";

type ToolsHireCtaProps = {
  tool: string;
};

/** Closing call to action under each tool, after the visitor has used it. */
export function ToolsHireCta({ tool }: ToolsHireCtaProps) {
  const track = (target: string) =>
    trackEvent("tools_cta_click", { tool, placement: "footer", target });

  return (
    <section
      aria-labelledby={`hire-${tool}`}
      className="flex flex-col gap-5 rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:p-7"
    >
      <div className="flex flex-col gap-2">
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-muted)]">
          Built by Shriyash, AI Engineer, open to roles and consulting
        </span>
        <h2
          id={`hire-${tool}`}
          className="text-[20px] font-semibold tracking-[-0.015em] text-[var(--color-foreground)] sm:text-[22px]"
        >
          Found this useful? I build tools like this for a living.
        </h2>
        <p className="max-w-2xl text-[14px] leading-relaxed text-[var(--color-secondary)]">
          I&apos;m an AI Engineer with 8+ years building production web products, RAG and
          semantic search systems, and internal tools teams use every day. I&apos;m open to
          full-time AI and full-stack roles, and to consulting on AI features, hiring tools and
          workflow automation.
        </p>
      </div>
      <div className="flex flex-wrap gap-2.5">
        <Link
          href="/contact"
          onClick={() => track("contact")}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-[var(--color-foreground)] px-4 text-[13.5px] font-medium text-[var(--color-background)] transition-opacity hover:opacity-90"
        >
          Get in touch
          <ArrowRight size={14} />
        </Link>
        <Link
          href="/about"
          onClick={() => track("about")}
          className="inline-flex h-10 items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 text-[13.5px] font-medium text-[var(--color-foreground)] transition-colors hover:border-[var(--color-border-strong)]"
        >
          About me
        </Link>
        <a
          href={siteConfig.links.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => track("linkedin")}
          className="inline-flex h-10 items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 text-[13.5px] font-medium text-[var(--color-foreground)] transition-colors hover:border-[var(--color-border-strong)]"
        >
          Connect on LinkedIn
        </a>
      </div>
    </section>
  );
}
