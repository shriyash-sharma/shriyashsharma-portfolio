import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

import type { RecruiterTool } from "@/lib/tools/registry";
import { TOOLS_HUB_PATH } from "@/lib/tools/registry";

type ToolPageHeaderProps = {
  tool: RecruiterTool;
  heading: string;
  intro: string;
};

const CHIPS = ["Free", "No sign-up", "Runs in your browser"];

export function ToolPageHeader({ tool, heading, intro }: ToolPageHeaderProps) {
  const Icon = tool.icon;
  return (
    <header className="flex flex-col gap-4">
      <Link
        href={TOOLS_HUB_PATH}
        className="inline-flex w-fit items-center gap-1.5 text-[12.5px] text-[var(--color-muted)] transition-colors hover:text-[var(--color-foreground)]"
      >
        <ArrowLeft size={14} />
        All recruiter tools
      </Link>
      <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-muted)]">
        <Icon size={13} style={{ color: tool.accent }} />
        {tool.title}
      </span>
      <h1 className="max-w-3xl text-[28px] font-medium leading-[1.12] tracking-[-0.02em] text-[var(--color-foreground)] sm:text-[36px]">
        {heading}
      </h1>
      <p className="max-w-3xl text-[14.5px] leading-relaxed text-[var(--color-secondary)] sm:text-[15.5px]">
        {intro}
      </p>
      <ul className="flex flex-wrap gap-2" aria-label="Tool features">
        {CHIPS.map((chip) => (
          <li
            key={chip}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-surface-2)] px-2.5 py-1 text-[12px] text-[var(--color-secondary)]"
          >
            {chip === "Runs in your browser" ? <ShieldCheck size={13} /> : null}
            {chip}
          </li>
        ))}
      </ul>
    </header>
  );
}
