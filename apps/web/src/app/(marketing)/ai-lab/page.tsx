import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FlaskConical } from "lucide-react";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { ToolGrid, AiLabConcepts } from "@/features/ai-lab";
import { AiLabHeroMap } from "@/features/ai-lab/components/ai-lab-hero-map";
import { aiLabTools } from "@/lib/ai-lab/tools";
import { CLAUDE_HUB_PATH, GLOSSARY_PATH, LEARN_INDEX_PATH } from "@/lib/ai-lab-learn/pages";
import {
  breadcrumbJsonLd,
  learningResourceJsonLd,
} from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata("aiLab", {
  title: "AI Lab | Learn How AI Chatbots, Search and Agents Work",
});

const AI_LAB_KEYWORDS = Array.from(
  new Set(aiLabTools.flatMap((tool) => tool.tags))
);

/** Four ideas a complete beginner needs before the tools make sense. */
const PRIMER = [
  {
    title: "An AI model",
    color: "#0ea5e9",
    body: "A program that has read a huge amount of text and learned to write the next words. Chatbots like Claude are built on one.",
  },
  {
    title: "A prompt",
    color: "#8b5cf6",
    body: "The message you send the model: your question, plus any instructions or examples. Better prompts get better answers.",
  },
  {
    title: "Turning words into numbers",
    color: "#f59e0b",
    body: "Computers can't feel meaning, so AI turns text into lists of numbers called embeddings. Texts that mean similar things get similar numbers.",
  },
  {
    title: "RAG: looking things up first",
    color: "#10b981",
    body: "RAG lets the AI search your own documents before it answers, so it replies from real sources instead of from memory.",
  },
];

const LEARN_LINKS = [
  {
    href: LEARN_INDEX_PATH,
    title: "Explainers",
    description: "Short reads on embeddings, chunking, search and RAG.",
  },
  {
    href: CLAUDE_HUB_PATH,
    title: "Building with Claude",
    description: "Agents, tools, structured output and managing context.",
  },
  {
    href: GLOSSARY_PATH,
    title: "Glossary",
    description: "Every AI word on this site, explained in one line.",
  },
  {
    href: "/videos",
    title: "Videos",
    description: "One AI idea per video, in Hinglish, in about a minute.",
  },
];

const SECTION_HEADING =
  "text-[22px] !font-bold tracking-[-0.02em] text-[var(--color-foreground)] sm:text-[26px]";

export default function AiLabPage() {
  return (
    <>
      <JsonLdScript
        data={[
          learningResourceJsonLd({
            title: "AI Lab: learn how AI chatbots, search and agents work",
            description:
              "Free, hands-on tools that show how AI tools work in plain language: how text becomes numbers, how AI search finds answers, how much a model can read at once, and how chatbots look things up before they answer.",
            path: "/ai-lab",
            keywords: AI_LAB_KEYWORDS,
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "AI Lab", path: "/ai-lab" },
          ]),
        ]}
      />
      <PageShell>
        <Section>
          <div className="flex flex-col gap-16 pb-16">
            {/* Hero */}
            <header className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
              <div className="flex flex-col gap-6">
                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-1 text-[12.5px] font-semibold text-[var(--color-foreground)]">
                  <FlaskConical size={14} />
                  AI Lab
                </span>
                <h1 className="text-[36px] !font-bold text-[var(--color-foreground)] sm:text-[52px]">
                  See how AI tools like chatbots really work
                </h1>
                <p className="max-w-xl text-[16px] leading-relaxed text-[var(--color-secondary)]">
                  Seven small, free tools you can play with in your browser. Each one shows a
                  single idea behind AI chatbots and AI search, with a ready-made example so you
                  can start with one click. No sign-up and no AI knowledge needed.
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/ai-lab/embedding-visualizer"
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--color-foreground)] px-5 py-2.5 text-[14px] font-semibold text-[var(--color-background)] transition-opacity hover:opacity-90"
                  >
                    Start with step 1
                    <ArrowRight size={15} />
                  </Link>
                  <Link
                    href={LEARN_INDEX_PATH}
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-strong)] px-5 py-2.5 text-[14px] font-semibold text-[var(--color-foreground)] transition-colors hover:bg-[var(--color-surface-2)]"
                  >
                    Read the explainers
                  </Link>
                </div>
              </div>
              <AiLabHeroMap />
            </header>

            {/* Primer for complete beginners */}
            <section aria-labelledby="ai-lab-primer" className="flex flex-col gap-6">
              <h2 id="ai-lab-primer" className={SECTION_HEADING}>
                New here? Start with these 4 ideas
              </h2>
              <ul className="grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
                {PRIMER.map((item) => (
                  <li key={item.title} className="flex flex-col gap-2">
                    <span
                      className="h-1 w-10 rounded-full"
                      style={{ backgroundColor: item.color }}
                      aria-hidden
                    />
                    <h3 className="text-[17px] !font-bold tracking-[-0.01em] text-[var(--color-foreground)]">
                      {item.title}
                    </h3>
                    <p className="text-[13.5px] leading-relaxed text-[var(--color-secondary)]">
                      {item.body}
                    </p>
                  </li>
                ))}
              </ul>
            </section>

            {/* Tools */}
            <div className="flex flex-col gap-6">
              <div className="flex flex-col gap-2">
                <h2 className={SECTION_HEADING}>The learning path</h2>
                <p className="max-w-3xl text-[14.5px] leading-relaxed text-[var(--color-secondary)]">
                  Go in order if you can. Steps 1 to 3 each show one idea. Step 4 puts them
                  together into a chatbot that looks things up before it answers. Steps 5 to 7
                  go a bit deeper.
                </p>
              </div>
              <ToolGrid />
            </div>

            {/* Reading */}
            <section aria-labelledby="ai-lab-reading" className="flex flex-col gap-5">
              <h2 id="ai-lab-reading" className={SECTION_HEADING}>
                Prefer to read or watch?
              </h2>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {LEARN_LINKS.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="group flex flex-col gap-1.5 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-colors hover:border-[var(--color-foreground)]"
                  >
                    <span className="inline-flex items-center gap-1.5 text-[16px] font-bold text-[var(--color-foreground)]">
                      {item.title}
                      <ArrowRight
                        size={15}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </span>
                    <span className="text-[13.5px] leading-relaxed text-[var(--color-secondary)]">
                      {item.description}
                    </span>
                  </Link>
                ))}
              </div>
            </section>

            {/* Educational overview: crawlable concepts for SEO/GEO */}
            <AiLabConcepts />
          </div>
        </Section>
      </PageShell>
    </>
  );
}
