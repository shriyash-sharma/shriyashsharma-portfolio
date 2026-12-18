import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { AiLabHireCta, VectorSearchExplorer } from "@/features/ai-lab";
import { VECTOR_SEARCH_KEYWORDS } from "@/lib/ai-lab/vector-search";
import {
  breadcrumbJsonLd,
  learningResourceJsonLd,
  techArticleJsonLd,
} from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata("aiLabVectorSearchExplorer", {
  title: "Vector Search Explorer | How Vector Search Picks Results",
});

const PUBLISHED_AT = "2026-12-09";

export default function VectorSearchExplorerPage() {
  return (
    <>
      <JsonLdScript
        data={[
          learningResourceJsonLd({
            title: "Vector Search Explorer: How Vector Search Picks Results",
            description:
              "Try vector search in your browser. See how each document gets a score against your question, how the number of results and a minimum score change the list, and why fast search can miss a match.",
            path: "/ai-lab/vector-search-explorer",
            keywords: VECTOR_SEARCH_KEYWORDS,
          }),
          techArticleJsonLd({
            title: "Vector Search Explained: Scores, Top-k and Fast Search",
            description:
              "Try vector search in your browser. See how each document gets a score against your question, how the number of results and a minimum score change the list, and why fast search can miss a match.",
            path: "/ai-lab/vector-search-explorer",
            datePublished: PUBLISHED_AT,
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "AI Lab", path: "/ai-lab" },
            { name: "Vector Search Explorer", path: "/ai-lab/vector-search-explorer" },
          ]),
        ]}
      />
      <PageShell>
        <Section>
          <div className="flex flex-col gap-8">
            <header className="flex flex-col gap-4">
              <Link
                href="/ai-lab"
                className="inline-flex w-fit items-center gap-1.5 text-[12.5px] text-[var(--color-muted)] transition-colors hover:text-[var(--color-foreground)]"
              >
                <ArrowLeft size={14} />
                Back to AI Lab
              </Link>
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-muted)]">
                <Search size={13} />
                Vector Search Explorer
              </span>
              <h1 className="max-w-3xl text-[28px] font-medium leading-[1.12] tracking-[-0.02em] text-[var(--color-foreground)] sm:text-[36px]">
                See How Vector Search Picks the Best Matches
              </h1>
              <p className="max-w-3xl text-[14.5px] leading-relaxed text-[var(--color-secondary)] sm:text-[15.5px]">
                Pick a question and you&apos;ll see it compared with every document. The closest ones come out on top. Then try the fast search that real databases use. It only checks part of the collection, so it&apos;s quicker, but it can miss a good match.
              </p>
            </header>

            <VectorSearchExplorer />
            <AiLabHireCta tool="vector-search-explorer" />
          </div>
        </Section>
      </PageShell>
    </>
  );
}
