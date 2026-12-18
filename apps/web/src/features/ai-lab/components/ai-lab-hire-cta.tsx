"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { trackEvent } from "@/lib/analytics/ga";

type AiLabHireCtaProps = {
  /** Slug of the tool this CTA is shown on, sent with the analytics event. */
  tool: string;
};

/**
 * Shown at the bottom of each interactive AI Lab tool page. These pages get
 * the deepest engagement on the site, but previously had no path from "I
 * played with this demo" to "this person is open to work" — this closes
 * that gap with a link to /about and /contact.
 */
export function AiLabHireCta({ tool }: AiLabHireCtaProps) {
  return (
    <div className="mt-4 flex flex-col gap-4 rounded-[20px] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div className="flex flex-col gap-1">
        <p className="text-[14.5px] font-semibold text-[var(--color-foreground)]">
          Like what you just saw?
        </p>
        <p className="max-w-xl text-[13.5px] leading-relaxed text-[var(--color-secondary)]">
          I build systems like this professionally — RAG pipelines, semantic
          search, and AI-assisted products in production.
        </p>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2.5">
        <Link
          href="/about"
          onClick={() => trackEvent("ai_lab_cta_click", { location: tool, target: "about" })}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] px-4 text-[13.5px] font-medium text-[var(--color-foreground)] transition-colors hover:border-[var(--color-border-strong)]"
        >
          See my work
        </Link>
        <Link
          href="/contact"
          onClick={() => trackEvent("ai_lab_cta_click", { location: tool, target: "contact" })}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-md bg-[var(--color-foreground)] px-4 text-[13.5px] font-medium !text-[#0a0a0a] transition-colors hover:bg-[var(--color-accent)]"
        >
          Get in touch
          <ArrowRight size={14} />
        </Link>
      </div>
    </div>
  );
}
