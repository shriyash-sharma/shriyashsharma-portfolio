import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Bot } from "lucide-react";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { AiAgentSimulator, AiLabHireCta } from "@/features/ai-lab";
import { AGENT_SIMULATOR_KEYWORDS } from "@/lib/ai-lab/agent-simulator";
import {
  breadcrumbJsonLd,
  learningResourceJsonLd,
  techArticleJsonLd,
} from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata("aiLabAgentSimulator", {
  title: "AI Agent Simulator | Watch an Agent Use Tools",
});

const PUBLISHED_AT = "2026-12-09";

export default function AiAgentSimulatorPage() {
  return (
    <>
      <JsonLdScript
        data={[
          learningResourceJsonLd({
            title: "AI Agent Simulator: Watch an Agent Use Tools",
            description:
              "Step through an AI agent as it plans, uses tools, reads the results, fixes a mistake and gives its answer. A scripted demo that runs in your browser.",
            path: "/ai-lab/ai-agent-simulator",
            keywords: AGENT_SIMULATOR_KEYWORDS,
          }),
          techArticleJsonLd({
            title: "AI Agents Explained: Plans, Tools and Fixing Mistakes",
            description:
              "Step through an AI agent as it plans, uses tools, reads the results, fixes a mistake and gives its answer. A scripted demo that runs in your browser.",
            path: "/ai-lab/ai-agent-simulator",
            datePublished: PUBLISHED_AT,
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "AI Lab", path: "/ai-lab" },
            { name: "AI Agent Simulator", path: "/ai-lab/ai-agent-simulator" },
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
                <Bot size={13} />
                AI Agent Simulator
              </span>
              <h1 className="max-w-3xl text-[28px] font-medium leading-[1.12] tracking-[-0.02em] text-[var(--color-foreground)] sm:text-[36px]">
                Watch an AI Agent Use Tools to Get a Job Done
              </h1>
              <p className="max-w-3xl text-[14.5px] leading-relaxed text-[var(--color-secondary)] sm:text-[15.5px]">
                Give the agent a task and follow it step by step. You&apos;ll see it make a plan, use tools and read what comes back. When something fails, you&apos;ll see how it recovers.
              </p>
            </header>

            <AiAgentSimulator />
            <AiLabHireCta tool="ai-agent-simulator" />
          </div>
        </Section>
      </PageShell>
    </>
  );
}
