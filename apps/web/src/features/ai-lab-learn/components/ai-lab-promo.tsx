import Link from "next/link";
import { ArrowRight, FlaskConical } from "lucide-react";
import { Section } from "@/components/layout/section";
import { CLAUDE_HUB_PATH, GLOSSARY_PATH, LEARN_INDEX_PATH } from "@/lib/ai-lab-learn/pages";

/**
 * Small "learn AI by trying it" card that links into the AI Lab.
 * Use `standalone` on pages where it is not already inside a Section.
 */
export function AiLabPromo({
  standalone = false,
  className = "",
}: {
  standalone?: boolean;
  className?: string;
}) {
  const card = (
    <aside
      aria-label="AI Lab"
      className={`flex flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 ${className}`}
    >
      <div className="flex min-w-0 flex-col gap-1.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-muted)]">
          <FlaskConical size={13} />
          AI Lab
        </span>
        <p className="text-[17px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">
          Learn how AI search and agents work by trying them
        </p>
        <p className="text-[13.5px] leading-relaxed text-[var(--color-secondary)]">
          Free tools that run in your browser, with plain-language guides on RAG,
          embeddings and building with Claude.
        </p>
        <nav aria-label="AI Lab guides" className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-[13px]">
          <Link href={LEARN_INDEX_PATH} className="text-[var(--color-secondary)] underline-offset-4 hover:text-[var(--color-foreground)] hover:underline">
            Explainers
          </Link>
          <Link href={CLAUDE_HUB_PATH} className="text-[var(--color-secondary)] underline-offset-4 hover:text-[var(--color-foreground)] hover:underline">
            Building with Claude
          </Link>
          <Link href={GLOSSARY_PATH} className="text-[var(--color-secondary)] underline-offset-4 hover:text-[var(--color-foreground)] hover:underline">
            Glossary
          </Link>
          <Link href="/videos" className="text-[var(--color-secondary)] underline-offset-4 hover:text-[var(--color-foreground)] hover:underline">
            Videos
          </Link>
        </nav>
      </div>
      <Link
        href="/ai-lab"
        className="inline-flex w-fit shrink-0 items-center gap-1.5 rounded-full bg-[var(--color-foreground)] px-4 py-2 text-[13px] font-medium text-[var(--color-background)] transition-opacity hover:opacity-90"
      >
        Open the AI Lab
        <ArrowRight size={14} />
      </Link>
    </aside>
  );

  return standalone ? <Section>{card}</Section> : card;
}
