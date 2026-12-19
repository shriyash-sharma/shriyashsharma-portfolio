import Link from "next/link";
import { ArrowRight, FlaskConical } from "lucide-react";

import { recruiterTools } from "@/lib/tools/registry";

/** Links to the other recruiter tools and to the AI Lab, for internal linking. */
export function RelatedTools({ current }: { current: string }) {
  const others = recruiterTools.filter((tool) => tool.slug !== current);
  return (
    <section aria-labelledby="related-tools" className="flex flex-col gap-4">
      <h3
        id="related-tools"
        className="text-[18px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]"
      >
        More free recruiter tools
      </h3>
      <div className="grid gap-3 sm:grid-cols-3">
        {others.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.slug}
              href={tool.href}
              className="group flex flex-col gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 transition-colors hover:border-[var(--color-border-strong)]"
            >
              <Icon size={18} style={{ color: tool.accent }} aria-hidden />
              <span className="inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-[var(--color-foreground)]">
                {tool.title}
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </span>
              <span className="text-[13px] leading-relaxed text-[var(--color-secondary)]">
                {tool.tagline}
              </span>
            </Link>
          );
        })}
        <Link
          href="/ai-lab"
          className="group flex flex-col gap-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 transition-colors hover:border-[var(--color-border-strong)]"
        >
          <FlaskConical size={18} className="text-[var(--color-muted)]" aria-hidden />
          <span className="inline-flex items-center gap-1.5 text-[14.5px] font-semibold text-[var(--color-foreground)]">
            AI Lab
            <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
          </span>
          <span className="text-[13px] leading-relaxed text-[var(--color-secondary)]">
            See how AI chatbots and AI search work, with hands-on demos.
          </span>
        </Link>
      </div>
    </section>
  );
}
