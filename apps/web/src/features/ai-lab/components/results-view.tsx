"use client";

import * as React from "react";
import {
  ArrowRight,
  Boxes,
  Database,
  Layers,
  ListOrdered,
  MessageCircleQuestion,
  RotateCcw,
  Search,
  Sparkles,
  Terminal,
  TriangleAlert,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import type { RagExplorerResponse } from "@/lib/api/contracts/ai-lab";
import { StepCard, StepConnector } from "./step-card";
import { MetricsBar } from "./metrics-bar";
import { highlightTerms, questionTerms } from "./highlight";
import { RAG_PIPELINE_STAGES } from "./pipeline-overview";

/** How many chunks the chunking step lists before "Show all". */
const CHUNK_PREVIEW_COUNT = 6;

function formatVector(values: number[], withEllipsis = true): string {
  if (!values.length) return "[ ]";
  return `[${values.map((value) => value.toFixed(2)).join(", ")}${
    withEllipsis ? " …" : ""
  }]`;
}

/** DOM id of the retrieved-chunk card with the given rank (1-based). */
function retrievedAnchor(rank: number): string {
  return `rag-retrieved-${rank}`;
}

/** Step card id for a pipeline stage, kept in sync with the overview map. */
function stepAnchor(index: number): string {
  return RAG_PIPELINE_STAGES[index]?.anchor ?? `rag-step-${index + 1}`;
}

/**
 * The backend returns this text (with `implemented: true`) when retrieval
 * worked but the LLM call threw. Detected here so the UI can show an error
 * state instead of presenting it as an answer.
 */
const MODEL_FAILURE_PREFIX =
  "Retrieval and prompt construction succeeded, but the model call failed";

/** Last segment of a heading path like "Guide › Section › Subsection". */
function lastHeading(path: string | null): string | null {
  if (!path) return null;
  const parts = path.split(" › ");
  return parts[parts.length - 1]?.trim() || null;
}

/**
 * The chunker prepends the last `chunk_overlap` characters of the previous
 * chunk, then a blank line. That tail often starts mid-word, so it is shown
 * separately (dimmed, labelled) rather than as if the chunk began there.
 */
function splitOverlap(
  content: string,
  previousContent: string | undefined,
  overlapChars: number
): { overlap: string | null; rest: string } {
  if (!previousContent || overlapChars <= 0) {
    return { overlap: null, rest: content };
  }
  let best = -1;
  let position = content.indexOf("\n\n");
  while (position > 0 && position <= overlapChars) {
    if (previousContent.endsWith(content.slice(0, position))) {
      best = position;
    }
    position = content.indexOf("\n\n", position + 2);
  }
  if (best <= 0) return { overlap: null, rest: content };
  return {
    overlap: content.slice(0, best),
    rest: content.slice(best).replace(/^\s+/, ""),
  };
}

export function ResultsView({
  result,
  onRetry,
  afterAnswer,
}: {
  result: RagExplorerResponse;
  /** Re-runs the pipeline with the same inputs (used when generation fails). */
  onRetry?: () => void;
  /** Rendered right below the answer card (e.g. the run comparison). */
  afterAnswer?: React.ReactNode;
}) {
  const terms = questionTerms(result.query);
  const topScore = result.retrieved[0]?.score ?? 0;
  const fullVector =
    result.embedding.query_vector_full ?? result.embedding.query_vector_preview;
  const retrievedChunkIndexes = new Set(
    result.retrieved.map((item) => item.chunk_index)
  );
  const chunksByIndex = new Map(
    result.chunks.map((chunk) => [chunk.index, chunk])
  );
  const overlapFor = (chunkIndex: number, content: string) =>
    splitOverlap(
      content,
      chunksByIndex.get(chunkIndex - 1)?.content,
      result.chunk_overlap
    );
  const answerFailed =
    !result.answer.implemented ||
    result.answer.text.startsWith(MODEL_FAILURE_PREFIX);
  const [showAllChunks, setShowAllChunks] = React.useState(false);
  const visibleChunks = showAllChunks
    ? result.chunks
    : result.chunks.slice(0, CHUNK_PREVIEW_COUNT);
  const hiddenChunkCount = result.chunks.length - visibleChunks.length;

  return (
    <div className="flex flex-col gap-4">
      {/* Answer first: most visitors want this before the details. */}
      <section
        className={cn(
          "rounded-xl border bg-[var(--color-surface)] p-5 sm:p-6",
          answerFailed
            ? "border-amber-400/40"
            : "border-[var(--color-border-strong)]"
        )}
        aria-label="Answer"
      >
        {answerFailed ? (
          <div role="alert">
            <span className="flex items-center gap-2 text-[15px] font-medium text-[var(--color-foreground)]">
              <TriangleAlert size={16} className="text-amber-400" />
              The answer step didn&apos;t finish
            </span>
            <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--color-secondary)]">
              {result.answer.implemented
                ? "The AI model didn't respond this time. Retrieval still worked — the sources it found are below, and every step of the pipeline is shown."
                : "The AI model isn't set up on this server, so no answer could be written. Retrieval still worked — the sources it found are below."}
            </p>
            {onRetry && result.answer.implemented ? (
              <button
                type="button"
                onClick={onRetry}
                className={cn(
                  "mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface-3)] px-3 py-1.5 text-[12.5px] font-medium",
                  "text-[var(--color-foreground)] transition-colors hover:bg-[var(--color-surface-2)]"
                )}
              >
                <RotateCcw size={13} />
                Try again
              </button>
            ) : null}
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2 text-[15px] font-medium text-[var(--color-foreground)]">
                <Sparkles size={16} />
                Answer
              </span>
              <MatchStrengthBadge topScore={topScore} />
            </div>
            <div className="mt-3 text-[14px] leading-relaxed text-[var(--color-foreground)] whitespace-pre-wrap">
              <AnswerText text={result.answer.text} sourceCount={result.retrieved.length} />
            </div>
          </>
        )}
        {result.retrieved.length ? (
          <div className="mt-4 flex flex-col gap-1.5">
            <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--color-secondary)]">
              {answerFailed ? "Sources retrieval found" : "Sources from your text"}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {result.retrieved.map((item) => (
                <a
                  key={item.rank}
                  href={`#${retrievedAnchor(item.rank)}`}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2.5 py-1 text-[11.5px]",
                    "text-[var(--color-secondary)] transition-colors",
                    "hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]"
                  )}
                >
                  <span className="font-mono font-medium text-[var(--color-foreground)]">
                    [{item.rank}]
                  </span>
                  Chunk #{item.chunk_index}
                  <span className="font-mono text-[var(--color-muted)]">
                    {Math.round(item.score * 100)}%
                  </span>
                </a>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {afterAnswer}

      <div className="mt-2 flex flex-col gap-1">
        <h2 className="text-[15px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">
          How this answer was made
        </h2>
        <p className="text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
          Every step of the RAG pipeline, in order. Each step has a one-line
          summary — open &ldquo;Learn more&rdquo; for the details.
        </p>
      </div>

      <MetricsBar result={result} />

      <StepCard
        id={stepAnchor(0)}
        step={1}
        title="Question"
        icon={MessageCircleQuestion}
        plain="This is what you asked. Everything below is about answering it from your text."
        explainer={
          <p>
            Everything starts with the user&apos;s question. RAG never sends just
            this question to the model alone — it first finds supporting evidence
            so the answer is grounded in real text.
          </p>
        }
      >
        <blockquote className="rounded-lg border-l-2 border-[var(--color-border-strong)] bg-[var(--color-surface-2)] px-4 py-3 text-[13.5px] text-[var(--color-foreground)]">
          {result.query}
        </blockquote>
      </StepCard>

      <StepConnector />

      <StepCard
        id={stepAnchor(1)}
        step={2}
        title="Chunking"
        icon={Layers}
        plain="Your text is cut into small pieces that overlap a little, so each piece holds one idea."
        summary={`${result.chunks.length} chunk${
          result.chunks.length === 1 ? "" : "s"
        } · size ${result.chunk_size} · overlap ${result.chunk_overlap}`}
        explainer={
          <>
            <p>
              <Term>What:</Term> The document is broken into smaller, overlapping
              pieces. Each chunk aims to hold a single idea.
            </p>
            <p>
              <Term>Why:</Term> Embedding models and context windows are
              size-limited, and retrieval is far more precise when each piece
              covers one topic — so the system can fetch just the relevant span.
            </p>
            <p>
              <Term>Overlap:</Term> Chunks repeat a little text from their
              neighbor so an idea split across a boundary still appears, in full,
              in at least one chunk. That protects recall.
            </p>
          </>
        }
      >
        <div className="mb-3 flex flex-wrap gap-2">
          <Badge label="Chunk size" value={`${result.chunk_size} chars`} />
          <Badge label="Overlap" value={`${result.chunk_overlap} chars`} />
          <Badge label="Total chunks" value={String(result.chunks.length)} />
        </div>
        <div className="flex flex-col gap-2">
          {visibleChunks.map((chunk) => {
            const { overlap, rest } = overlapFor(chunk.index, chunk.content);
            return (
              <details
                key={chunk.index}
                className="group rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)]"
              >
                <summary className="flex cursor-pointer list-none flex-col gap-1.5 px-3.5 py-2.5">
                  <div className="flex items-center justify-between gap-3 text-[12.5px]">
                    <span className="flex min-w-0 items-center gap-2 font-medium text-[var(--color-foreground)]">
                      <span className="rounded bg-[var(--color-surface-3)] px-1.5 py-0.5 font-mono text-[11px]">
                        #{chunk.index}
                      </span>
                      <span
                        className="truncate text-[var(--color-secondary)]"
                        title={chunk.heading_path ?? undefined}
                      >
                        {lastHeading(chunk.heading_path) || "Chunk"}
                      </span>
                      {retrievedChunkIndexes.has(chunk.index) ? (
                        <span className="shrink-0 rounded border border-[var(--color-border-strong)] px-1.5 py-0.5 text-[11px] text-[var(--color-foreground)]">
                          Retrieved
                        </span>
                      ) : null}
                    </span>
                    <span className="flex shrink-0 items-center gap-2 font-mono text-[11px] text-[var(--color-muted)]">
                      <span>{chunk.char_count} ch</span>
                      <span aria-hidden>·</span>
                      <span>~{chunk.token_estimate} tok</span>
                    </span>
                  </div>
                  <p className="line-clamp-2 font-mono text-[12px] leading-relaxed text-[var(--color-secondary)] group-open:hidden">
                    {rest}
                  </p>
                </summary>
                <div className="border-t border-[var(--color-border)] px-3.5 py-3 font-mono text-[12px] leading-relaxed text-[var(--color-secondary)] whitespace-pre-wrap">
                  <ChunkText overlap={overlap} fromChunk={chunk.index - 1}>
                    {rest}
                  </ChunkText>
                </div>
              </details>
            );
          })}
        </div>
        {result.chunk_overlap > 0 ? (
          <p className="mt-2 text-[11.5px] leading-relaxed text-[var(--color-muted)]">
            Open a chunk to see its overlap: the dimmed text at the start is
            repeated from the end of the previous chunk.
          </p>
        ) : null}
        {result.chunks.length > CHUNK_PREVIEW_COUNT ? (
          <button
            type="button"
            onClick={() => setShowAllChunks((previous) => !previous)}
            className={cn(
              "mt-2 w-full rounded-lg border border-dashed border-[var(--color-border)] px-3 py-2 text-[12px] font-medium",
              "text-[var(--color-secondary)] transition-colors",
              "hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]"
            )}
          >
            {showAllChunks
              ? "Show fewer chunks"
              : `Show all ${result.chunks.length} chunks (${hiddenChunkCount} more)`}
          </button>
        ) : null}
      </StepCard>

      <StepConnector />

      <StepCard
        id={stepAnchor(2)}
        step={3}
        title="Embeddings"
        icon={Boxes}
        plain="Each piece, and your question, is turned into a list of numbers that captures its meaning."
        summary={`${result.embedding.model} · ${result.embedding.dimensions} dimensions`}
        explainer={
          <>
            <p>
              <Term>What:</Term> An embedding converts text into numbers that
              represent meaning. Each chunk and the question become a vector — a
              list of {result.embedding.dimensions} numbers.
            </p>
            <p>
              <Term>Why:</Term> Vectors let a computer measure how similar two
              pieces of text are by how closely their vectors point — even when
              they share no exact words.
            </p>
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Model" value={result.embedding.model} mono />
          <Stat label="Dimensions" value={String(result.embedding.dimensions)} />
          <Stat
            label="Generation time"
            value={`${Math.round(result.embedding.generation_ms)} ms`}
          />
        </div>

        <details className="group mt-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)]">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3.5 py-3">
            <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--color-muted)]">
              Vector preview
            </span>
            <span className="text-[11px] text-[var(--color-muted)]">
              {result.embedding.query_vector_preview.length} preview / {fullVector.length} full dims
            </span>
          </summary>

          <div className="border-t border-[var(--color-border)] px-3.5 py-3">
            <code className="block overflow-x-auto font-mono text-[12.5px] text-[var(--color-foreground)]">
              {formatVector(result.embedding.query_vector_preview)}
            </code>
            <VectorBars values={result.embedding.query_vector_preview} />

            <div className="mt-3 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] p-2.5">
              <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--color-muted)]">
                Full preview values
              </p>
              <code className="mt-1.5 block overflow-x-auto whitespace-pre-wrap font-mono text-[11.5px] leading-relaxed text-[var(--color-secondary)]">
                {formatVector(fullVector, false)}
              </code>
            </div>
          </div>
        </details>

        {/* Conceptual question-vs-chunk comparison */}
        <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
          <ConceptVector label="Question vector" tone="strong" />
          <div className="flex items-center justify-center text-[11px] font-medium text-[var(--color-muted)]">
            cosine similarity →
          </div>
          <ConceptVector label="Chunk vector" tone="muted" />
        </div>
        <p className="mt-2 text-[11.5px] leading-relaxed text-[var(--color-muted)]">
          The question and every chunk are embedded with the same model, so they
          live in the same space and can be compared directly.
        </p>

        {result.embedding.is_fallback ? (
          <p className="mt-2 rounded-md border border-dashed border-[var(--color-border)] bg-[var(--color-surface-2)]/50 p-2.5 text-[11.5px] text-[var(--color-muted)]">
            Note: the open-source model was unavailable in this environment, so a
            deterministic local fallback embedding was used. Similarity still
            tracks shared vocabulary.
          </p>
        ) : null}
      </StepCard>

      <StepConnector />

      <StepCard
        id={stepAnchor(3)}
        step={4}
        title="Indexing"
        icon={Database}
        plain="The vectors are stored in an index so they can be searched quickly."
        summary={`${result.embedding.chunk_count} vectors · ${result.embedding.dimensions} dimensions each · in-memory index`}
        explainer={
          <>
            <p>
              <Term>What:</Term> Every chunk vector is saved in an index, next to
              the chunk text it came from. Searching later means looking up
              vectors in this index.
            </p>
            <p>
              <Term>In this demo:</Term> your document is small, so its vectors
              are kept in the server&apos;s memory and the search checks every one
              of them (an exact search).
            </p>
            <p>
              <Term>In production:</Term> vectors are stored once, when documents
              are added, in a vector database such as pgvector, Pinecone or
              Qdrant. Approximate nearest-neighbor indexes like HNSW let it
              search millions of vectors in milliseconds.
            </p>
          </>
        }
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <Stat label="Vectors stored" value={String(result.embedding.chunk_count)} />
          <Stat label="Numbers per vector" value={String(result.embedding.dimensions)} />
          <Stat label="Index type" value="In-memory, exact" />
        </div>
        <div className="mt-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] p-3">
          <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--color-muted)]">
            The index · one box per chunk vector
          </span>
          <div className="mt-2 flex flex-wrap gap-1">
            {result.chunks.map((chunk) => {
              const isRetrieved = retrievedChunkIndexes.has(chunk.index);
              return (
                <span
                  key={chunk.index}
                  title={`Chunk #${chunk.index}${isRetrieved ? " (retrieved)" : ""}`}
                  className={cn(
                    "flex h-7 min-w-7 items-center justify-center rounded px-1 font-mono text-[11px]",
                    isRetrieved
                      ? "bg-[var(--color-foreground)] text-[var(--color-background)]"
                      : "border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-muted)]"
                  )}
                >
                  {chunk.index}
                </span>
              );
            })}
          </div>
          <p className="mt-2 text-[11px] text-[var(--color-muted)]">
            Filled boxes are the chunks the search picked in the next step.
          </p>
        </div>
      </StepCard>

      <StepConnector />

      <StepCard
        id={stepAnchor(4)}
        step={5}
        title="Vector Search"
        icon={Search}
        plain="Your question's vector is compared with every stored vector to find the closest meanings."
        summary={`Top-${result.vector_search.top_k} of ${result.vector_search.total_chunks} chunks · ${result.vector_search.search_ms.toFixed(
          1
        )} ms`}
        explainer={
          <>
            <p>
              <Term>What:</Term> The question vector is compared against every
              chunk vector with cosine similarity, and the closest matches are
              kept.
            </p>
            <p>
              <Term>Why:</Term> This is semantic search — it finds passages that
              mean the same thing as the question, which is how RAG locates
              relevant evidence quickly, even across huge corpora.
            </p>
          </>
        }
      >
        <div className="flex flex-wrap items-center justify-center gap-2 text-center">
          {["Question", "Embedding", "Similarity Search", "Ranking", "Top Matches"].map(
            (label, index, arr) => (
              <div key={label} className="flex items-center gap-2">
                <span
                  className={cn(
                    "rounded-lg border px-3 py-2 text-[12px] font-medium",
                    index === arr.length - 1
                      ? "border-[var(--color-border-strong)] bg-[var(--color-surface-3)] text-[var(--color-foreground)]"
                      : "border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-secondary)]"
                  )}
                >
                  {label}
                </span>
                {index < arr.length - 1 ? (
                  <ArrowRight
                    size={13}
                    className="text-[var(--color-muted)]"
                    aria-hidden
                  />
                ) : null}
              </div>
            )
          )}
        </div>

        <div className="mt-4 flex flex-col gap-2">
          {result.retrieved.map((item) => (
            <SimilarityRow
              key={item.rank}
              rank={item.rank}
              chunkIndex={item.chunk_index}
              score={item.score}
              topScore={topScore}
            />
          ))}
        </div>
      </StepCard>

      <StepConnector />

      <StepCard
        id={stepAnchor(5)}
        step={6}
        title="Retrieved Chunks"
        icon={ListOrdered}
        plain="These best-matching pieces become the evidence the AI is allowed to use."
        summary="Highest-scoring chunks become the grounding context."
        explainer={
          <p>
            These are the passages the search judged most relevant. Each score is
            the cosine similarity between the question and the chunk — higher
            means a closer semantic match. These chunks become the grounding
            context supplied to the language model. Matching terms are
            highlighted.
          </p>
        }
      >
        <div className="flex flex-col gap-2.5">
          {result.retrieved.map((item) => (
            <div
              key={item.rank}
              id={retrievedAnchor(item.rank)}
              className="scroll-mt-24 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] p-3.5 target:border-[var(--color-border-strong)] target:bg-[var(--color-surface-3)]"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2 text-[12.5px] font-medium text-[var(--color-foreground)]">
                  <span className="rounded bg-[var(--color-surface-3)] px-1.5 py-0.5 font-mono text-[11px]">
                    [{item.rank}]
                  </span>
                  Chunk #{item.chunk_index}
                  <span className="font-mono text-[11px] text-[var(--color-muted)]">
                    ~{item.token_estimate} tok
                  </span>
                </span>
                <span className="font-mono text-[12px] font-medium text-[var(--color-foreground)]">
                  {Math.round(item.score * 100)}%
                </span>
              </div>
              <ScoreBar score={item.score} topScore={topScore} />
              {(() => {
                const { overlap, rest } = overlapFor(item.chunk_index, item.content);
                return (
                  <div className="mt-2 font-mono text-[12px] leading-relaxed text-[var(--color-secondary)] whitespace-pre-wrap">
                    <ChunkText overlap={overlap} fromChunk={item.chunk_index - 1}>
                      {highlightTerms(rest, terms)}
                    </ChunkText>
                  </div>
                );
              })()}
            </div>
          ))}
        </div>
      </StepCard>

      <StepConnector />

      <StepCard
        id={stepAnchor(6)}
        step={7}
        title="Prompt Construction"
        icon={Terminal}
        plain="The rules, the evidence and your question are combined into one message for the AI."
        summary={`Final prompt is ${result.prompt.total_chars.toLocaleString()} characters.`}
        explainer={
          <p>
            <Term>Grounding:</Term> the retrieved chunks are stitched together
            with a system prompt and the question into one final prompt. The
            model is instructed to answer only from this context, which sharply
            reduces hallucination.
          </p>
        }
      >
        <div className="mb-3 flex flex-wrap gap-2">
          <Badge
            label="Context size"
            value={`${result.prompt.context_block.length.toLocaleString()} ch`}
          />
          <Badge
            label="Prompt size"
            value={`${result.prompt.total_chars.toLocaleString()} ch`}
          />
        </div>
        <div className="flex flex-col gap-2">
          <PromptPart label="System Prompt" body={result.prompt.system_prompt} />
          <PromptOperator symbol="+" />
          <PromptPart label="Retrieved Context" body={result.prompt.context_block} />
          <PromptOperator symbol="+" />
          <PromptPart label="User Question" body={result.prompt.user_question} />
          <PromptOperator symbol="=" />
          <PromptPart label="Final Prompt" body={result.prompt.final_prompt} emphasis />
        </div>
      </StepCard>

      <StepConnector />

      <StepCard
        id={stepAnchor(7)}
        step={8}
        title="Final Answer"
        icon={Sparkles}
        plain="The AI writes an answer using only that evidence, and cites it as [1], [2]…"
        summary={`${result.answer.provider} · ${result.answer.model}`}
        explainer={
          <p>
            The grounded prompt is sent to the language model, which writes an
            answer using only the retrieved evidence. Because the facts come from
            your content, the response stays accurate and traceable. Click a
            citation like [1] to see the chunk it came from.
          </p>
        }
      >
        <div className="mb-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Stat
            label="Generation"
            value={`${Math.round(result.answer.response_ms)} ms`}
          />
          <Stat label="Length" value={`${result.answer.text.length} ch`} />
          <Stat label="Sources used" value={String(result.retrieved.length)} />
          <MatchStrengthStat topScore={topScore} />
        </div>
        <div
          className={cn(
            "rounded-lg border bg-[var(--color-surface-2)] p-4 text-[13.5px] leading-relaxed whitespace-pre-wrap",
            answerFailed
              ? "border-amber-400/40 text-[var(--color-secondary)]"
              : "border-[var(--color-border)] text-[var(--color-foreground)]"
          )}
        >
          <AnswerText text={result.answer.text} sourceCount={result.retrieved.length} />
        </div>
      </StepCard>
    </div>
  );
}

/**
 * Renders the model's answer, turning citations like "[2]" into links to the
 * matching retrieved chunk. Numbers outside the retrieved range stay plain text.
 */
function AnswerText({
  text,
  sourceCount,
}: {
  text: string;
  sourceCount: number;
}) {
  const parts = text.split(/(\[\d+\])/g);
  return (
    <>
      {parts.map((part, index) => {
        const match = /^\[(\d+)\]$/.exec(part);
        const rank = match ? Number(match[1]) : 0;
        if (match && rank >= 1 && rank <= sourceCount) {
          return (
            <a
              key={index}
              href={`#${retrievedAnchor(rank)}`}
              className="rounded bg-[var(--color-surface-3)] px-1 font-mono text-[0.85em] text-[var(--color-foreground)] underline-offset-2 hover:underline"
              title={`Jump to source [${rank}]`}
            >
              [{rank}]
            </a>
          );
        }
        return <React.Fragment key={index}>{part}</React.Fragment>;
      })}
    </>
  );
}

/** Chunk body with its overlap (if any) dimmed and labelled. */
function ChunkText({
  overlap,
  fromChunk,
  children,
}: {
  overlap: string | null;
  fromChunk: number;
  children: React.ReactNode;
}) {
  return (
    <>
      {overlap ? (
        <span className="mb-2 block border-l-2 border-dashed border-[var(--color-border-strong)] pl-2.5 text-[var(--color-muted)]">
          <span className="mb-0.5 block font-sans text-[11px] font-medium not-italic text-[var(--color-muted)]">
            Overlap from chunk #{fromChunk}
          </span>
          <span className="italic">…{overlap}</span>
        </span>
      ) : null}
      {children}
    </>
  );
}

function Term({ children }: { children: React.ReactNode }) {
  return (
    <strong className="text-[var(--color-foreground)]">{children}</strong>
  );
}

function Badge({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2.5 py-1 text-[11px]">
      <span className="text-[var(--color-muted)]">{label}</span>
      <span className="font-medium text-[var(--color-foreground)]">{value}</span>
    </span>
  );
}

function Stat({
  label,
  value,
  mono,
}: {
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] p-3">
      <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--color-muted)]">
        {label}
      </span>
      <p
        className={cn(
          "mt-1 truncate text-[13px] text-[var(--color-foreground)]",
          mono && "font-mono text-[12px]"
        )}
        title={value}
      >
        {value}
      </p>
    </div>
  );
}

const MATCH_STRENGTH_HINT =
  "How closely the best chunk matched your question. It measures retrieval, not whether the answer is correct.";

function MatchStrengthDot({ tone }: { tone: MatchTone }) {
  return (
    <span
      className={cn(
        "h-2 w-2 rounded-full",
        tone === "high"
          ? "bg-emerald-400"
          : tone === "medium"
            ? "bg-amber-400"
            : "bg-[var(--color-muted)]"
      )}
    />
  );
}

function MatchStrengthBadge({ topScore }: { topScore: number }) {
  const { label, tone } = matchStrength(topScore);
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2.5 py-1 text-[11px] text-[var(--color-secondary)]"
      title={MATCH_STRENGTH_HINT}
    >
      <MatchStrengthDot tone={tone} />
      Source match: {label}
    </span>
  );
}

function MatchStrengthStat({ topScore }: { topScore: number }) {
  const { label, tone } = matchStrength(topScore);
  return (
    <div
      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] p-3"
      title={MATCH_STRENGTH_HINT}
    >
      <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--color-muted)]">
        Source match
      </span>
      <p className="mt-1 flex items-center gap-1.5 text-[13px] text-[var(--color-foreground)]">
        <MatchStrengthDot tone={tone} />
        {label}
      </p>
    </div>
  );
}

type MatchTone = "high" | "medium" | "low";

function matchStrength(topScore: number): { label: string; tone: MatchTone } {
  if (topScore >= 0.6) return { label: "Strong", tone: "high" };
  if (topScore >= 0.3) return { label: "Medium", tone: "medium" };
  return { label: "Weak", tone: "low" };
}

function SimilarityRow({
  rank,
  chunkIndex,
  score,
  topScore,
}: {
  rank: number;
  chunkIndex: number;
  score: number;
  topScore: number;
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-20 shrink-0 font-mono text-[11.5px] text-[var(--color-secondary)]">
        Chunk #{chunkIndex}
      </span>
      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[var(--color-surface-3)]">
        <div
          className={cn(
            "h-full rounded-full",
            rank === 1
              ? "bg-[var(--color-foreground)]"
              : "bg-[var(--color-secondary)]"
          )}
          style={{ width: `${barWidth(score, topScore)}%` }}
        />
      </div>
      <span className="w-10 shrink-0 text-right font-mono text-[12px] font-medium text-[var(--color-foreground)]">
        {Math.round(score * 100)}%
      </span>
    </div>
  );
}

function ScoreBar({ score, topScore }: { score: number; topScore: number }) {
  return (
    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--color-surface-3)]">
      <div
        className="h-full rounded-full bg-[var(--color-foreground)]"
        style={{ width: `${barWidth(score, topScore)}%` }}
      />
    </div>
  );
}

/** Scale the bar to the top score so the ranking stays visually legible. */
function barWidth(score: number, topScore: number): number {
  if (topScore <= 0) return 0;
  return Math.max(4, Math.min(100, (score / topScore) * 100));
}

function VectorBars({ values }: { values: number[] }) {
  const max = Math.max(0.0001, ...values.map((v) => Math.abs(v)));
  return (
    <div className="mt-3 flex items-end gap-1" aria-hidden>
      {values.map((value, index) => {
        const height = Math.max(8, (Math.abs(value) / max) * 40);
        return (
          <div
            key={index}
            className={cn(
              "w-full rounded-sm",
              value >= 0
                ? "bg-[var(--color-foreground)]/70"
                : "bg-[var(--color-muted)]/70"
            )}
            style={{ height }}
          />
        );
      })}
    </div>
  );
}

function ConceptVector({
  label,
  tone,
}: {
  label: string;
  tone: "strong" | "muted";
}) {
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] p-3">
      <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--color-muted)]">
        {label}
      </span>
      <div className="mt-2 flex items-end gap-1" aria-hidden>
        {Array.from({ length: 12 }).map((_, index) => (
          <div
            key={index}
            className={cn(
              "w-full rounded-sm",
              tone === "strong"
                ? "bg-[var(--color-foreground)]/60"
                : "bg-[var(--color-muted)]/50"
            )}
            style={{
              height: 8 + ((index * (tone === "strong" ? 7 : 5)) % 30),
            }}
          />
        ))}
      </div>
    </div>
  );
}

function PromptPart({
  label,
  body,
  emphasis,
}: {
  label: string;
  body: string;
  emphasis?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border p-3",
        emphasis
          ? "border-[var(--color-border-strong)] bg-[var(--color-surface-3)]"
          : "border-[var(--color-border)] bg-[var(--color-surface-2)]"
      )}
    >
      <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--color-muted)]">
        {label}
      </span>
      <pre className="mt-1.5 max-h-40 overflow-auto whitespace-pre-wrap font-mono text-[11.5px] leading-relaxed text-[var(--color-secondary)]">
        {body}
      </pre>
    </div>
  );
}

function PromptOperator({ symbol }: { symbol: string }) {
  return (
    <div className="flex justify-center" aria-hidden>
      <span className="font-mono text-[15px] text-[var(--color-muted)]">
        {symbol}
      </span>
    </div>
  );
}
