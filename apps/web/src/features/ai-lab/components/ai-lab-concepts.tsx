import Link from "next/link";
import { ArrowRight } from "lucide-react";

type Concept = {
  title: string;
  body: string;
  href?: string;
  linkLabel?: string;
};

/**
 * Short, server-rendered overview for the AI Lab landing page, written for
 * complete beginners. Each block links to a tool or an explainer that goes
 * deeper. It also gives search engines crawlable text on the hub.
 */
const CONCEPTS: Concept[] = [
  {
    title: "What is RAG?",
    body: "RAG stands for retrieval-augmented generation. In plain words: before the AI answers, it searches a set of documents you trust and reads the best matches. Then it answers from those, instead of from memory. That makes answers more accurate and lets the AI show where each fact came from.",
    href: "/ai-lab/rag-explorer",
    linkLabel: "Watch it happen in the RAG Explorer",
  },
  {
    title: "What are embeddings?",
    body: "An embedding is a list of numbers that stands for the meaning of a piece of text. Texts that mean similar things get similar numbers. That is how a computer can tell that “cheap flights” and “low-cost airfare” are about the same thing.",
    href: "/ai-lab/learn/what-are-embeddings",
    linkLabel: "Read: what are embeddings?",
  },
  {
    title: "How AI search finds matches",
    body: "AI search turns your question into numbers too, then looks for the documents whose numbers are closest. The usual closeness score is called cosine similarity. A score near 1 means a close match. Near 0 means unrelated.",
    href: "/ai-lab/semantic-search-playground",
    linkLabel: "Try the Semantic Search Playground",
  },
  {
    title: "Why AI can’t just read everything",
    body: "Every model has a limit on how much text it can read in one go, called the context window. It is counted in tokens, which are small pieces of text, about three quarters of a word on average. Send too much and some of it gets cut. Searching first keeps the AI’s reading short and on topic.",
    href: "/ai-lab/context-window-visualizer",
    linkLabel: "See the limit in the Context Window Visualizer",
  },
];

export function AiLabConcepts() {
  return (
    <section
      aria-labelledby="ai-lab-concepts-heading"
      className="flex flex-col gap-8 border-t border-[var(--color-border)] pt-12"
    >
      <header className="flex max-w-3xl flex-col gap-2">
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-muted)]">
          The ideas behind the tools
        </span>
        <h2
          id="ai-lab-concepts-heading"
          className="text-[24px] font-medium tracking-[-0.015em] text-[var(--color-foreground)] sm:text-[28px]"
        >
          How AI chatbots find and use information
        </h2>
        <p className="text-[14px] leading-relaxed text-[var(--color-secondary)]">
          A short, plain-language summary of what the tools above show. For more, see the{" "}
          <Link
            href="/ai-lab/learn"
            className="font-medium text-[var(--color-foreground)] underline decoration-[var(--color-border-strong)] underline-offset-4 transition-colors hover:decoration-current"
          >
            explainers
          </Link>{" "}
          or the{" "}
          <Link
            href="/ai-lab/glossary"
            className="font-medium text-[var(--color-foreground)] underline decoration-[var(--color-border-strong)] underline-offset-4 transition-colors hover:decoration-current"
          >
            glossary
          </Link>
          .
        </p>
      </header>

      <div className="grid grid-cols-1 gap-x-10 gap-y-8 sm:grid-cols-2">
        {CONCEPTS.map((concept) => (
          <article key={concept.title} className="flex flex-col gap-2">
            <h3 className="text-[16px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">
              {concept.title}
            </h3>
            <p className="text-[14px] leading-relaxed text-[var(--color-secondary)]">
              {concept.body}
            </p>
            {concept.href && concept.linkLabel ? (
              <Link
                href={concept.href}
                className="inline-flex w-fit items-center gap-1 text-[12.5px] font-medium text-[var(--color-foreground)] opacity-80 transition-opacity hover:opacity-100"
              >
                {concept.linkLabel}
                <ArrowRight size={12} />
              </Link>
            ) : null}
          </article>
        ))}
      </div>

      <Link
        href="/ai-lab/rag-explorer"
        className="inline-flex w-fit items-center gap-1.5 text-[13px] font-medium text-[var(--color-foreground)] opacity-80 transition-opacity hover:opacity-100"
      >
        See it all work together in the RAG Explorer
        <ArrowRight size={14} />
      </Link>
    </section>
  );
}
