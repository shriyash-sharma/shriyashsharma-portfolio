"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Database,
  Lightbulb,
  Network,
  Search,
  Type,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import {
  clamp01,
  findSemanticExample,
  isKeywordMatch,
  keywordSearch,
  keywordTerms,
  SEMANTIC_SEARCH_DATASET,
  SEMANTIC_SEARCH_DEFAULT_QUERY,
  SEMANTIC_SEARCH_EXAMPLES,
  SEMANTIC_SEARCH_QUERY_MAX_CHARS,
  type KeywordResult,
  type SemanticExample,
} from "@/lib/ai-lab/semantic-search";

const TOP_K = 5;

type Comparison = {
  query: string;
  terms: string[];
  keyword: KeywordResult[];
  /** Precomputed semantic example, or null for a custom query. */
  example: SemanticExample | null;
};

function compare(query: string): Comparison {
  return {
    query,
    terms: keywordTerms(query),
    keyword: keywordSearch(query, TOP_K),
    example: findSemanticExample(query) ?? null,
  };
}

const DOC_TEXT = new Map(SEMANTIC_SEARCH_DATASET.map((row) => [row.id, row.text]));

export function SemanticSearchPlayground() {
  const [query, setQuery] = React.useState(SEMANTIC_SEARCH_DEFAULT_QUERY);
  const [comparison, setComparison] = React.useState<Comparison>(() =>
    compare(SEMANTIC_SEARCH_DEFAULT_QUERY)
  );
  const [hint, setHint] = React.useState<string | null>(null);
  const resultsRef = React.useRef<HTMLDivElement>(null);

  const run = React.useCallback((nextQuery: string) => {
    const normalized = nextQuery.trim().slice(0, SEMANTIC_SEARCH_QUERY_MAX_CHARS);
    if (normalized.length < 2) {
      setHint("Type at least 2 characters, or pick an example.");
      return;
    }
    setHint(null);
    setComparison(compare(normalized));
    window.requestAnimationFrame(() => {
      const element = resultsRef.current;
      if (!element) return;
      const top = element.getBoundingClientRect().top;
      if (top < 0 || top > window.innerHeight * 0.6) {
        element.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }, []);

  function pickExample(exampleQuery: string) {
    setQuery(exampleQuery);
    run(exampleQuery);
  }

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* 1. Query */}
      <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
        <header className="flex items-center gap-2">
          <Search size={15} className="text-[var(--color-muted)]" />
          <h2 className="text-[14px] font-medium text-[var(--color-foreground)]">
            Search 71 short documents two ways
          </h2>
        </header>
        <p className="mt-1.5 text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
          Keyword search only finds documents that contain your exact words.
          Semantic search finds documents that mean the same thing. Pick an
          example to see where they differ.
        </p>

        <form
          className="mt-3 flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            run(query);
          }}
        >
          <input
            value={query}
            onChange={(event) =>
              setQuery(event.target.value.slice(0, SEMANTIC_SEARCH_QUERY_MAX_CHARS))
            }
            maxLength={SEMANTIC_SEARCH_QUERY_MAX_CHARS}
            placeholder="Try: stop bots from spamming my API"
            aria-label="Search query"
            className={cn(
              "h-11 min-w-0 flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3.5 text-[14px]",
              "text-[var(--color-foreground)] placeholder:text-[var(--color-muted)]",
              "focus-visible:border-[var(--color-border-strong)] focus-visible:outline-none"
            )}
          />
          <Button type="submit" size="lg" className="sm:w-auto">
            <Network size={15} />
            Compare searches
          </Button>
        </form>
        {hint ? (
          <p className="mt-2 text-[12px] text-[var(--color-secondary)]" aria-live="polite">
            {hint}
          </p>
        ) : null}

        <div className="mt-3 flex flex-col gap-1.5">
          <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--color-secondary)]">
            Examples
          </span>
          <div className="flex flex-wrap gap-1.5">
            {SEMANTIC_SEARCH_EXAMPLES.map((example) => {
              const active =
                comparison.query.toLowerCase() === example.query.toLowerCase();
              return (
                <button
                  key={example.query}
                  type="button"
                  onClick={() => pickExample(example.query)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[12px] transition-colors",
                    active
                      ? "border-[var(--color-border-strong)] bg-[var(--color-surface-3)] text-[var(--color-foreground)]"
                      : "border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]"
                  )}
                >
                  {example.query}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Verdict + results */}
      <div ref={resultsRef} className="flex scroll-mt-20 flex-col gap-4">
        <Verdict comparison={comparison} />

        <div className="grid gap-4 lg:grid-cols-2">
          <ResultColumn
            icon={Type}
            title="Keyword search"
            subtitle={
              comparison.terms.length
                ? `Looks for: ${comparison.terms.join(", ")}`
                : "No searchable words in the query."
            }
          >
            {comparison.keyword.length === 0 ? (
              <EmptyResult>
                No document contains these exact words, so keyword search
                returns nothing.
              </EmptyResult>
            ) : (
              comparison.keyword.map((row, index) => (
                <ResultCard
                  key={row.id}
                  rank={index + 1}
                  docId={row.id}
                  relevant={comparison.example?.relevantIds.includes(row.id)}
                  showRelevance={Boolean(comparison.example)}
                  footer={`Matched: ${row.matchedTerms.join(", ")}`}
                >
                  <HighlightedText text={row.text} terms={comparison.terms} />
                </ResultCard>
              ))
            )}
          </ResultColumn>

          <ResultColumn
            icon={Lightbulb}
            title="Semantic search"
            subtitle={
              comparison.example
                ? "Ranks by meaning · precomputed for this example"
                : "Ranks by meaning"
            }
          >
            {comparison.example ? (
              comparison.example.semantic.map((item, index) => (
                <ResultCard
                  key={item.id}
                  rank={index + 1}
                  docId={item.id}
                  relevant={comparison.example?.relevantIds.includes(item.id)}
                  showRelevance
                  footer={`Why it matched: ${item.why}`}
                  score={item.score}
                >
                  {DOC_TEXT.get(item.id)}
                </ResultCard>
              ))
            ) : (
              <EmptyResult>
                Live semantic search for your own queries is coming soon. Pick
                one of the examples above to see how semantic search ranks the
                same documents.
              </EmptyResult>
            )}
          </ResultColumn>
        </div>
        {comparison.example ? (
          <p className="text-[11.5px] leading-relaxed text-[var(--color-muted)]">
            Semantic results for the examples were prepared in advance, to show what an embedding model returns. The scores are examples, not exact values. Keyword results are calculated live in your browser.
          </p>
        ) : null}
      </div>

      {/* 3. How each search works */}
      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
          <h2 className="text-[14px] font-medium text-[var(--color-foreground)]">
            How each search works
          </h2>
          <div className="mt-3 flex flex-col gap-3">
            <PipelineRow
              title="Keyword"
              steps={["Query", "Split into words", "Find docs with those words", "Results"]}
            />
            <PipelineRow
              title="Semantic"
              steps={["Query", "Embedding", "Compare meaning", "Rank", "Results"]}
            />
          </div>
          <p className="mt-3 text-[12px] leading-relaxed text-[var(--color-secondary)]">
            Neither one always wins. Keyword search is best for exact names and IDs. Semantic search is best for natural questions. Many real systems use both, which is called hybrid search.
          </p>
        </article>

        <article className="flex flex-col rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
          <h2 className="text-[14px] font-medium text-[var(--color-foreground)]">
            Where this fits in RAG
          </h2>
          <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
            RAG stands for retrieval-augmented generation. In that name, retrieval means finding the right text first. Semantic search does that job. It finds the chunks (small pieces) of your documents that an AI model uses to write its answer.
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[12px]">
            {["Documents", "Chunks", "Embeddings", "Semantic search", "LLM answer"].map(
              (step, index, all) => (
                <React.Fragment key={step}>
                  <span
                    className={cn(
                      "rounded-md border px-2 py-1",
                      step === "Semantic search"
                        ? "border-[var(--color-border-strong)] bg-[var(--color-surface-3)] text-[var(--color-foreground)]"
                        : "border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-secondary)]"
                    )}
                  >
                    {step}
                  </span>
                  {index < all.length - 1 ? (
                    <ArrowRight size={12} className="text-[var(--color-muted)]" aria-hidden />
                  ) : null}
                </React.Fragment>
              )
            )}
          </div>
          <Link
            href="/ai-lab/rag-explorer"
            className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[13px] font-medium text-[var(--color-foreground)] underline-offset-4 hover:underline"
          >
            Next: see it inside a full RAG pipeline
            <ArrowRight size={14} />
          </Link>
        </article>
      </section>

      {/* 4. Dataset, collapsed */}
      <details className="group rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 sm:p-5">
          <span className="flex items-center gap-2">
            <Database size={15} className="text-[var(--color-muted)]" />
            <span className="text-[14px] font-medium text-[var(--color-foreground)]">
              View all {SEMANTIC_SEARCH_DATASET.length} documents
            </span>
          </span>
          <span
            className="text-[12px] text-[var(--color-muted)] transition-transform group-open:rotate-90"
            aria-hidden
          >
            ›
          </span>
        </summary>
        <ol className="grid gap-2 border-t border-[var(--color-border)] p-4 sm:grid-cols-2 sm:p-5">
          {SEMANTIC_SEARCH_DATASET.map((row) => (
            <li
              key={row.id}
              className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-[12.5px] leading-relaxed text-[var(--color-secondary)]"
            >
              <span className="mr-1.5 font-mono text-[11px] text-[var(--color-muted)]">
                #{row.id}
              </span>
              {row.text}
            </li>
          ))}
        </ol>
      </details>
    </div>
  );
}

function Verdict({ comparison }: { comparison: Comparison }) {
  const { example, keyword } = comparison;
  if (!example) {
    return (
      <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-[13px] leading-relaxed text-[var(--color-secondary)]">
        Keyword search found{" "}
        <strong className="text-[var(--color-foreground)]">
          {keyword.length} document{keyword.length === 1 ? "" : "s"}
        </strong>{" "}
        containing your words. Try an example to compare it with semantic
        search.
      </div>
    );
  }

  const relevant = new Set(example.relevantIds);
  const keywordHits = keyword.filter((row) => relevant.has(row.id)).length;
  const semanticHits = example.semantic.filter((row) => relevant.has(row.id)).length;
  const winner =
    semanticHits > keywordHits
      ? "Semantic search wins"
      : keywordHits > semanticHits
        ? "Keyword search wins"
        : "It's a tie";

  return (
    <div className="rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-4 sm:p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-[15px] font-medium text-[var(--color-foreground)]">
          {winner}
        </span>
        <span className="text-[12.5px] text-[var(--color-secondary)]">
          Relevant results in the top {TOP_K}:{" "}
          <strong className="text-[var(--color-foreground)]">keyword {keywordHits}</strong>
          {" · "}
          <strong className="text-[var(--color-foreground)]">semantic {semanticHits}</strong>
        </span>
      </div>
      <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-secondary)]">
        {example.lesson}
      </p>
    </div>
  );
}

function ResultColumn({
  icon: Icon,
  title,
  subtitle,
  children,
}: {
  icon: typeof Type;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
      <header>
        <span className="flex items-center gap-2 text-[14px] font-medium text-[var(--color-foreground)]">
          <Icon size={15} className="text-[var(--color-muted)]" />
          {title}
        </span>
        <p className="mt-0.5 text-[12px] text-[var(--color-muted)]">{subtitle}</p>
      </header>
      <div className="flex flex-col gap-2">{children}</div>
    </section>
  );
}

function ResultCard({
  rank,
  docId,
  relevant,
  showRelevance,
  footer,
  score,
  children,
}: {
  rank: number;
  docId: number;
  relevant?: boolean;
  showRelevance: boolean;
  footer: string;
  score?: number;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border bg-[var(--color-background)] p-3",
        showRelevance && relevant
          ? "border-emerald-400/35"
          : "border-[var(--color-border)]"
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-[var(--color-muted)]">
          #{rank} · doc {docId}
        </span>
        {showRelevance ? (
          relevant ? (
            <span className="inline-flex items-center gap-1 rounded bg-emerald-400/10 px-1.5 py-0.5 text-[11px] font-medium text-emerald-300">
              <Check size={11} />
              Relevant
            </span>
          ) : (
            <span className="rounded bg-[var(--color-surface-3)] px-1.5 py-0.5 text-[11px] text-[var(--color-muted)]">
              Off-topic
            </span>
          )
        ) : null}
      </div>
      <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--color-foreground)]">
        {children}
      </p>
      {typeof score === "number" ? (
        <div className="mt-2 flex items-center gap-2">
          <div className="h-1.5 flex-1 rounded-full bg-[var(--color-surface-3)]">
            <div
              className="h-full rounded-full bg-[var(--color-foreground)]"
              style={{ width: `${clamp01(score) * 100}%` }}
            />
          </div>
          <span className="font-mono text-[11px] text-[var(--color-secondary)]">
            {score.toFixed(2)}
          </span>
        </div>
      ) : null}
      <p className="mt-1.5 text-[11.5px] text-[var(--color-muted)]">{footer}</p>
    </div>
  );
}

function EmptyResult({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-lg border border-dashed border-[var(--color-border)] p-4 text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
      {children}
    </p>
  );
}

/** Highlights the words keyword search matched. */
function HighlightedText({ text, terms }: { text: string; terms: string[] }) {
  const parts = text.split(/([A-Za-z0-9]+)/);
  return (
    <>
      {parts.map((part, index) =>
        /^[A-Za-z0-9]+$/.test(part) && isKeywordMatch(part, terms) ? (
          <mark
            key={index}
            className="rounded bg-[var(--color-foreground)]/15 px-0.5 text-[var(--color-foreground)]"
          >
            {part}
          </mark>
        ) : (
          <React.Fragment key={index}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

function PipelineRow({ title, steps }: { title: string; steps: string[] }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--color-secondary)]">
        {title}
      </span>
      <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
        {steps.map((step, index) => (
          <React.Fragment key={step}>
            <span className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2 py-1 text-[var(--color-secondary)]">
              {step}
            </span>
            {index < steps.length - 1 ? (
              <ArrowRight size={12} className="text-[var(--color-muted)]" aria-hidden />
            ) : null}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
