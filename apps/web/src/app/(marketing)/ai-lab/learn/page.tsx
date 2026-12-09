import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import { LearnHeader, LearnPageBody, RelatedLinks } from "@/features/ai-lab-learn";
import {
  CLAUDE_HUB_PAGE,
  EXPLAINER_PAGES,
  GLOSSARY_PAGE,
  LEARN_INDEX_PAGE,
} from "@/lib/ai-lab-learn/pages";
import { learnMetadata } from "@/lib/ai-lab-learn/seo";
import { breadcrumbJsonLd, itemListJsonLd } from "@/lib/seo/json-ld";

export const metadata: Metadata = learnMetadata(LEARN_INDEX_PAGE);

export default function LearnIndexPage() {
  return (
    <>
      <JsonLdScript
        data={[
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "AI Lab", path: "/ai-lab" },
            { name: "Explainers", path: LEARN_INDEX_PAGE.path },
          ]),
          itemListJsonLd({
            name: LEARN_INDEX_PAGE.title,
            path: LEARN_INDEX_PAGE.path,
            items: EXPLAINER_PAGES.map((p) => ({ name: p.title, path: p.path })),
          }),
        ]}
      />
      <PageShell>
        <LearnPageBody
          header={
            <LearnHeader
              icon={BookOpen}
              badge="Explainers"
              title="AI explainers in plain language"
              intro={
                <p>
                  Short reads on the ideas behind AI search and chatbots. Each one takes a
                  few minutes and links to a free tool where you can try the idea yourself.
                  If you are new, read them in this order.
                </p>
              }
            />
          }
        >
          <ol className="flex flex-col gap-3">
            {EXPLAINER_PAGES.map((page, index) => (
              <li key={page.path}>
                <Link
                  href={page.path}
                  className="flex gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 transition-colors hover:border-[var(--color-border-strong)]"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] text-[12px] tabular-nums text-[var(--color-muted)]">
                    {index + 1}
                  </span>
                  <span className="flex flex-col gap-1">
                    <span className="text-[15px] font-medium text-[var(--color-foreground)]">
                      {page.shortTitle}
                    </span>
                    <span className="text-[13.5px] leading-relaxed text-[var(--color-secondary)]">
                      {page.description}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>

          <RelatedLinks
            title="More to explore"
            items={[
              {
                href: CLAUDE_HUB_PAGE.path,
                title: CLAUDE_HUB_PAGE.shortTitle,
                description: "Agents, Claude Code setup, structured output, tools and context, in plain words.",
              },
              {
                href: GLOSSARY_PAGE.path,
                title: GLOSSARY_PAGE.shortTitle,
                description: "One-line definitions of the AI words you keep running into.",
              },
            ]}
          />
        </LearnPageBody>
      </PageShell>
    </>
  );
}
