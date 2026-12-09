import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { VectorSearchExplorer } from "@/features/ai-lab";
import { VECTOR_SEARCH_KEYWORDS } from "@/lib/ai-lab/vector-search";
import {
  breadcrumbJsonLd,
  learningResourceJsonLd,
  techArticleJsonLd,
} from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata("aiLabVectorSearchExplorer", {
  title: "Vector Search Explorer | Cosine Similarity, Top-k and Approximate Search",
});

const PUBLISHED_AT = "2026-12-09";

export default function VectorSearchExplorerPage() {
  return (
    <>
      <JsonLdScript
        data={[
          learningResourceJsonLd({
            title: "Vector Search Explorer — Cosine Similarity, Top-k and Approximate Search",
            description:
              "Interactive tool to see how vector search ranks documents by cosine similarity, how top-k and similarity thresholds change results, and why approximate indexes trade a little recall for a lot of speed.",
            path: "/ai-lab/vector-search-explorer",
            keywords: VECTOR_SEARCH_KEYWORDS,
          }),
          techArticleJsonLd({
            title: "Vector Search Explained — Cosine Similarity, Top-k, Thresholds and ANN Indexes",
            description:
              "Interactive tool to see how vector search ranks documents by cosine similarity, how top-k and similarity thresholds change results, and why approximate indexes trade a little recall for a lot of speed.",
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
                See How Vector Search Ranks Results — and Why Fast Search Sometimes Misses One
              </h1>
              <p className="max-w-3xl text-[14.5px] leading-relaxed text-[var(--color-secondary)] sm:text-[15.5px]">
                Pick a question and watch it get compared with every document vector. Then switch to approximate search to see how real vector databases go faster by checking only part of the index — and what that costs.
              </p>
            </header>

            <VectorSearchExplorer />
          </div>
        </Section>
      </PageShell>
    </>
  );
}
