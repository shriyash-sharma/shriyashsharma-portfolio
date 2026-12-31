"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { GlossaryTerm } from "@/lib/ai-lab-learn/glossary";

/** Searchable glossary. Every term is in the server HTML; the filter only hides items. */
export function GlossaryList({ terms }: { terms: GlossaryTerm[] }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const visible = q
    ? terms.filter((t) => t.term.toLowerCase().includes(q) || t.definition.toLowerCase().includes(q))
    : terms;

  return (
    <div className="flex flex-col gap-5">
      <label className="relative block">
        <span className="sr-only">Search the glossary</span>
        <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-muted)]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a word, like token or agent"
          className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] py-2.5 pl-9 pr-3 text-[14px] text-[var(--color-foreground)] placeholder:text-[var(--color-muted)] focus:border-[var(--color-border-strong)] focus:outline-none"
        />
      </label>
      <p className="text-[12.5px] text-[var(--color-muted)]" aria-live="polite">
        {visible.length} of {terms.length} terms
      </p>
      <dl className="flex flex-col divide-y divide-[var(--color-border)]">
        {visible.map((t) => (
          <div key={t.id} id={t.id} className="flex scroll-mt-24 flex-col gap-1 py-4">
            <dt className="text-[15px] font-medium text-[var(--color-foreground)]">{t.term}</dt>
            <dd className="text-[14px] leading-relaxed text-[var(--color-secondary)]">
              {t.definition}
              {t.href ? (
                <>
                  {" "}
                  <Link
                    href={t.href}
                    className="whitespace-nowrap font-medium text-[var(--color-foreground)] underline decoration-[var(--color-border-strong)] underline-offset-4"
                  >
                    Learn more<span className="sr-only"> about {t.term}</span>
                  </Link>
                </>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
      {visible.length === 0 ? (
        <p className="text-[14px] text-[var(--color-secondary)]">No match. Try a shorter word.</p>
      ) : null}
    </div>
  );
}
