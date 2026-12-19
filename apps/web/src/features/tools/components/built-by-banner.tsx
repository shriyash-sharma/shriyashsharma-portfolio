"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { siteConfig } from "@/lib/constants/site";
import { trackEvent } from "@/lib/analytics/ga";

type BuiltByBannerProps = {
  /** Tool slug (or "hub"), sent with the analytics event. */
  tool: string;
};

/**
 * "Built by Shriyash" strip shown above every recruiter tool. Recruiters are
 * the main audience of these pages, so this is the path from a useful free
 * tool to the person who built it, who is open to full-time roles.
 */
export function BuiltByBanner({ tool }: BuiltByBannerProps) {
  const track = (target: string) =>
    trackEvent("tools_cta_click", { tool, placement: "banner", target });

  return (
    <aside
      aria-label="About the builder"
      className="flex flex-col gap-4 rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
    >
      <div className="flex items-center gap-3.5">
        <Image
          src={siteConfig.brand.portrait}
          alt="Shriyash Sharma"
          width={48}
          height={48}
          className="size-12 shrink-0 rounded-full object-cover"
        />
        <div className="flex flex-col gap-1">
          <p className="text-[14.5px] font-semibold leading-snug text-[var(--color-foreground)]">
            Built by{" "}
            <Link
              href="/about"
              onClick={() => track("about")}
              className="underline decoration-[var(--color-border-strong)] underline-offset-4 hover:decoration-[var(--color-foreground)]"
            >
              Shriyash
            </Link>
            , Claude Certified AI Engineer
          </p>
          <p className="inline-flex items-center gap-2 text-[13px] text-[var(--color-secondary)]">
            <span className="relative flex size-2" aria-hidden>
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            Open to full-time roles
          </p>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        <Link
          href="/projects"
          onClick={() => track("projects")}
          className="inline-flex h-9 items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] px-3.5 text-[13px] font-medium text-[var(--color-foreground)] transition-colors hover:border-[var(--color-border-strong)]"
        >
          See my work
        </Link>
        <Link
          href="/contact"
          onClick={() => track("contact")}
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-md bg-[var(--color-foreground)] px-3.5 text-[13px] font-medium text-[var(--color-background)] transition-opacity hover:opacity-90"
        >
          Hire me
          <ArrowRight size={14} />
        </Link>
      </div>
    </aside>
  );
}
