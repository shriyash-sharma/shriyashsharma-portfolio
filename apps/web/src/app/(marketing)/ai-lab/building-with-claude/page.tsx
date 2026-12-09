import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Bot, Braces, Network, Settings, Timer, Wrench } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import { Callout, LearnHeader, LearnPageBody, RelatedLinks, Topic } from "@/features/ai-lab-learn";
import { CLAUDE_HUB_PAGE, CLAUDE_PAGES, GLOSSARY_PAGE, LEARN_INDEX_PAGE } from "@/lib/ai-lab-learn/pages";
import { learnMetadata } from "@/lib/ai-lab-learn/seo";
import { breadcrumbJsonLd, itemListJsonLd, techArticleJsonLd } from "@/lib/seo/json-ld";

export const metadata: Metadata = learnMetadata(CLAUDE_HUB_PAGE);

const ICONS: Record<string, LucideIcon> = {
  "/ai-lab/building-with-claude/multi-agent-patterns": Network,
  "/ai-lab/building-with-claude/claude-code-setup": Settings,
  "/ai-lab/building-with-claude/structured-output": Braces,
  "/ai-lab/building-with-claude/tool-design-and-mcp": Wrench,
  "/ai-lab/building-with-claude/prompt-caching-and-compaction": Timer,
};

const WHAT_YOU_LEARN: Record<string, string> = {
  "/ai-lab/building-with-claude/multi-agent-patterns":
    "What an agent loop is, when one agent is enough, and six common ways to make agents work together. Includes a diagram for each.",
  "/ai-lab/building-with-claude/claude-code-setup":
    "What goes in CLAUDE.md, how hooks run your own scripts at set moments, and how permission rules decide what Claude can do without asking. Includes a snippet builder.",
  "/ai-lab/building-with-claude/structured-output":
    "How to get clean JSON back every time, what a JSON schema is, and how to check a reply before your code uses it. Includes an in-browser checker.",
  "/ai-lab/building-with-claude/tool-design-and-mcp":
    "How a model picks a tool, what MCP is, and how to write a tool description a model can actually use. Includes a scoring lab.",
  "/ai-lab/building-with-claude/prompt-caching-and-compaction":
    "How prompt caching makes repeat prompts cheaper, and how compaction keeps long chats going. Includes two demos.",
};

export default function BuildingWithClaudePage() {
  return (
    <>
      <JsonLdScript
        data={[
          techArticleJsonLd({
            title: CLAUDE_HUB_PAGE.title,
            description: CLAUDE_HUB_PAGE.description,
            path: CLAUDE_HUB_PAGE.path,
            datePublished: CLAUDE_HUB_PAGE.publishedAt,
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "AI Lab", path: "/ai-lab" },
            { name: "Building with Claude", path: CLAUDE_HUB_PAGE.path },
          ]),
          itemListJsonLd({
            name: CLAUDE_HUB_PAGE.title,
            path: CLAUDE_HUB_PAGE.path,
            items: CLAUDE_PAGES.map((p) => ({ name: p.title, path: p.path })),
          }),
        ]}
      />
      <PageShell>
        <LearnPageBody
          header={
            <LearnHeader
              icon={Bot}
              badge="Building with Claude"
              title="Building with Claude: the core ideas in plain language"
              intro={
                <p>
                  A guide to the ideas you need when you build apps and agents with Claude.
                  Each page explains one area in simple words and comes with a small tool you
                  can try in your browser. Nothing here calls a model, so it is all free.
                </p>
              }
            />
          }
        >
          <Callout title="Where to start">
            <p>
              New to this? Read about agents first. Most of the other ideas, like tools,
              structured output and context, are about making an agent work well.
            </p>
          </Callout>

          <ol className="flex flex-col gap-3">
            {CLAUDE_PAGES.map((page, index) => {
              const Icon = ICONS[page.path] ?? Bot;
              return (
                <li key={page.path}>
                  <Link
                    href={page.path}
                    className="group flex gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 transition-colors hover:border-[var(--color-border-strong)] sm:p-5"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-secondary)]">
                      <Icon size={17} />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="text-[11px] uppercase tracking-[0.12em] text-[var(--color-muted)]">
                        Part {index + 1}
                      </span>
                      <span className="text-[16px] font-medium text-[var(--color-foreground)]">
                        {page.shortTitle}
                      </span>
                      <span className="text-[13.5px] leading-relaxed text-[var(--color-secondary)]">
                        {WHAT_YOU_LEARN[page.path] ?? page.description}
                      </span>
                    </span>
                    <ArrowRight
                      size={18}
                      className="mt-1 shrink-0 text-[var(--color-muted)] transition-transform group-hover:translate-x-0.5"
                    />
                  </Link>
                </li>
              );
            })}
          </ol>

          <Topic title="A quick map of how the pieces fit">
            <p>
              An <strong>agent</strong> is a model working in a loop. It reads a task, calls a
              tool, looks at the result and decides what to do next. <strong>Tools</strong> are
              functions your code runs for the model, like a search or a database lookup.
              <strong> MCP</strong> is a standard way to plug tools and data into AI apps, so you
              can build a connector once and reuse it.
            </p>
            <p>
              When your code needs to read the model&apos;s reply, you ask for{" "}
              <strong>structured output</strong>: JSON in a shape you define. As tasks run
              longer, the conversation grows. <strong>Prompt caching</strong> makes the repeated
              parts cheaper, and <strong>compaction</strong> shrinks old history so the agent can
              keep going.
            </p>
            <p>
              <strong>Claude Code</strong> is an agent that works in your code project. You shape
              how it behaves with a CLAUDE.md file, hooks and permission rules.
            </p>
          </Topic>

          <RelatedLinks
            items={[
              {
                href: "/ai-lab/prompt-engineering-lab",
                title: "Prompt Engineering Lab",
                description: "See how roles, examples and format rules change the same prompt's output.",
              },
              {
                href: LEARN_INDEX_PAGE.path,
                title: "AI explainers",
                description: "Embeddings, chunking, search and RAG in plain words.",
              },
              {
                href: GLOSSARY_PAGE.path,
                title: GLOSSARY_PAGE.shortTitle,
                description: "Short definitions of every term on these pages.",
              },
              {
                href: "/ai-lab",
                title: "All AI Lab tools",
                description: "Free, hands-on tools for learning how AI search and agents work.",
              },
            ]}
          />
        </LearnPageBody>
      </PageShell>
    </>
  );
}
