import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, SlidersHorizontal } from "lucide-react";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { PromptEngineeringLab } from "@/features/ai-lab";
import { PROMPT_LAB_KEYWORDS } from "@/lib/ai-lab/prompt-lab";
import {
  breadcrumbJsonLd,
  learningResourceJsonLd,
  techArticleJsonLd,
} from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata("aiLabPromptEngineeringLab", {
  title: "Prompt Engineering Lab | Compare Prompts Side by Side",
});

const PUBLISHED_AT = "2026-12-09";

export default function PromptEngineeringLabPage() {
  return (
    <>
      <JsonLdScript
        data={[
          learningResourceJsonLd({
            title: "Prompt Engineering Lab — Compare Prompts Side by Side",
            description:
              "Compare five versions of the same prompt — plain, with a role, with examples, with an output format and with step-by-step reasoning — and see how each technique changes the answer.",
            path: "/ai-lab/prompt-engineering-lab",
            keywords: PROMPT_LAB_KEYWORDS,
          }),
          techArticleJsonLd({
            title: "Prompt Engineering Explained — Roles, Few-shot Examples, Output Formats and Reasoning",
            description:
              "Compare five versions of the same prompt — plain, with a role, with examples, with an output format and with step-by-step reasoning — and see how each technique changes the answer.",
            path: "/ai-lab/prompt-engineering-lab",
            datePublished: PUBLISHED_AT,
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "AI Lab", path: "/ai-lab" },
            { name: "Prompt Engineering Lab", path: "/ai-lab/prompt-engineering-lab" },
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
                <SlidersHorizontal size={13} />
                Prompt Engineering Lab
              </span>
              <h1 className="max-w-3xl text-[28px] font-medium leading-[1.12] tracking-[-0.02em] text-[var(--color-foreground)] sm:text-[36px]">
                See How Small Prompt Changes Transform the Answer
              </h1>
              <p className="max-w-3xl text-[14.5px] leading-relaxed text-[var(--color-secondary)] sm:text-[15.5px]">
                One task, five prompts. Each prompt adds a single technique to the last — a role, examples, an output format, step-by-step reasoning — so you can compare the answers side by side and see what each change really does.
              </p>
            </header>

            <PromptEngineeringLab />
          </div>
        </Section>
      </PageShell>
    </>
  );
}
