"use client";

import * as React from "react";
import {
  FileText,
  MessageCircleQuestion,
  RotateCcw,
  Sparkles,
  TriangleAlert,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { RagExplorerResponse } from "@/lib/api/contracts/ai-lab";
import {
  RAG_EXPLORER_CHUNK_SIZE_STEP,
  RAG_EXPLORER_DEFAULT_CHUNK_SIZE,
  RAG_EXPLORER_EXAMPLE_QUESTIONS,
  RAG_EXPLORER_MAX_CONTENT_CHARS,
  RAG_EXPLORER_MAX_CHUNK_SIZE,
  RAG_EXPLORER_MIN_CHUNK_SIZE,
  RAG_EXPLORER_SAMPLE_CONTENT,
} from "@/lib/ai-lab/sample-content";
import {
  PipelineOverview,
  RAG_PIPELINE_LAST_STAGE,
  RAG_PIPELINE_STAGES,
} from "./pipeline-overview";
import { ResultsView } from "./results-view";
import { RunComparison } from "./run-comparison";

type Status = "idle" | "loading" | "done" | "error";
type Toast = { id: number; message: string };

const MIN_CONTENT_CHARS = 20;
const MIN_QUESTION_CHARS = 3;
/**
 * How often the loading view moves to the next pipeline stage. The backend runs
 * the whole pipeline in one request, so this is a guided walkthrough of the
 * steps while the request is in flight, not live progress.
 */
const LOADING_STAGE_INTERVAL_MS = 1600;
/** Match the backend defaults (rag_chunk_overlap, ai_lab_default_top_k). */
const DEFAULT_CHUNK_OVERLAP = 120;
const DEFAULT_TOP_K = 4;

export function RagExplorer({
  maxContentChars = RAG_EXPLORER_MAX_CONTENT_CHARS,
}: {
  maxContentChars?: number;
}) {
  const sampleContent = React.useMemo(
    () => fitSampleToLimit(RAG_EXPLORER_SAMPLE_CONTENT, maxContentChars),
    [maxContentChars]
  );

  // Pre-populate with a high-quality sample so the tool is useful immediately.
  const [content, setContent] = React.useState(sampleContent);
  const [question, setQuestion] = React.useState("");
  const [chunkSize, setChunkSize] = React.useState(
    RAG_EXPLORER_DEFAULT_CHUNK_SIZE
  );
  const [status, setStatus] = React.useState<Status>("idle");
  const [error, setError] = React.useState<string | null>(null);
  const [chunkOverlap, setChunkOverlap] = React.useState(DEFAULT_CHUNK_OVERLAP);
  const [topK, setTopK] = React.useState(DEFAULT_TOP_K);
  const [result, setResult] = React.useState<RagExplorerResponse | null>(null);
  const [previousResult, setPreviousResult] =
    React.useState<RagExplorerResponse | null>(null);
  const [loadingStage, setLoadingStage] = React.useState(0);
  const [toasts, setToasts] = React.useState<Toast[]>([]);
  const toastIdRef = React.useRef(0);
  const contentLimitToastShownRef = React.useRef(false);
  const resultsRef = React.useRef<HTMLDivElement>(null);

  const showToast = React.useCallback((message: string) => {
    const id = toastIdRef.current + 1;
    toastIdRef.current = id;
    setToasts((previous) => [...previous, { id, message }]);
    window.setTimeout(() => {
      setToasts((previous) => previous.filter((toast) => toast.id !== id));
    }, 3200);
  }, []);

  // Walk through the pipeline stages while the request is running.
  React.useEffect(() => {
    if (status !== "loading") return;
    const timer = window.setInterval(() => {
      setLoadingStage((previous) =>
        Math.min(previous + 1, RAG_PIPELINE_LAST_STAGE)
      );
    }, LOADING_STAGE_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [status]);

  // Bring the results into view when a run starts, finishes or fails, on
  // every screen size. Skipped when they are already comfortably on screen.
  React.useEffect(() => {
    if (status === "idle") return;
    const element = resultsRef.current;
    if (!element) return;
    const top = element.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.5) {
      element.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [status]);

  const trimmedContentLength = content.trim().length;
  const trimmedQuestionLength = question.trim().length;

  const disabledReason =
    status === "loading"
      ? null
      : trimmedContentLength < MIN_CONTENT_CHARS
        ? `Add at least ${MIN_CONTENT_CHARS} characters of content, or click "Load sample".`
        : trimmedQuestionLength < MIN_QUESTION_CHARS
          ? "Type a question, or pick one of the examples."
          : null;

  const canSubmit =
    trimmedContentLength >= MIN_CONTENT_CHARS &&
    trimmedContentLength <= maxContentChars &&
    trimmedQuestionLength >= MIN_QUESTION_CHARS &&
    status !== "loading";

  const handleContentPaste = React.useCallback(
    (event: React.ClipboardEvent<HTMLTextAreaElement>) => {
      const pasted = event.clipboardData.getData("text");
      const target = event.currentTarget;
      const selectionLength = target.selectionEnd - target.selectionStart;
      const projectedLength = target.value.length - selectionLength + pasted.length;
      if (projectedLength > maxContentChars) {
        showToast(
          `Content limit is ${maxContentChars} characters. Extra text was cut off.`
        );
      }
    },
    [maxContentChars, showToast]
  );

  function handleRun(event: React.FormEvent) {
    event.preventDefault();
    void runPipeline();
  }

  async function runPipeline() {
    if (!canSubmit) return;

    setLoadingStage(0);
    setStatus("loading");
    setError(null);

    const normalizedContent = content
      .trim()
      .slice(0, maxContentChars);
    const normalizedQuestion = question.trim();

    try {
      const response = await fetch("/api/ai-lab/rag-explorer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: normalizedContent,
          question: normalizedQuestion,
          is_demo_content: normalizedContent === sampleContent,
          chunk_size: chunkSize,
          chunk_overlap: Math.min(chunkOverlap, chunkSize - 1),
          top_k: topK,
        }),
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as
          | { error?: string; detail?: string }
          | null;
        const message = payload?.error ?? payload?.detail;
        const limitMessage =
          response.status === 429
            ? `429 Too Many Requests. ${message ?? "Please try again later."}`
            : message;
        if (limitMessage) {
          showToast(limitMessage);
        }
        throw new Error(
          message ?? `Request failed with HTTP ${response.status}.`
        );
      }

      const data = (await response.json()) as RagExplorerResponse;
      setPreviousResult(result);
      setResult(data);
      setStatus("done");
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Something went wrong."
      );
      setStatus("error");
    }
  }

  function handleQuestionKeyDown(
    event: React.KeyboardEvent<HTMLTextAreaElement>
  ) {
    // Enter runs the pipeline; Shift+Enter inserts a new line.
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      event.currentTarget.form?.requestSubmit();
    }
  }

  const loadingMessage =
    RAG_PIPELINE_STAGES[loadingStage]?.runningMessage ?? "Working…";

  const questionPanel = (
    <Panel
      icon={MessageCircleQuestion}
      title="1. Ask a question"
      hint="Ask something the text below can answer. Press Enter to run."
    >
      <textarea
        value={question}
        onChange={(event) => setQuestion(event.target.value)}
        onKeyDown={handleQuestionKeyDown}
        placeholder="Type your own question, or click one below"
        spellCheck={false}
        rows={2}
        className={cn(
          "w-full resize-y rounded-lg border border-[var(--color-border)]",
          "bg-[var(--color-background)] p-3.5 text-[13.5px] leading-relaxed",
          "text-[var(--color-foreground)] placeholder:text-[var(--color-muted)]",
          "focus-visible:border-[var(--color-border-strong)] focus-visible:outline-none"
        )}
      />

      <div className="flex flex-col gap-2.5 rounded-lg border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-2)] p-3">
        <span
          className={cn(
            "flex items-center gap-1.5 text-[11.5px] font-medium text-[var(--color-foreground)]",
            !question && "animate-pulse"
          )}
        >
          <Sparkles size={13} />
          {question
            ? "Nice pick. Now press Run to see how the answer is built."
            : "New here? Click a question to try it."}
        </span>
        <div className="flex flex-wrap gap-2">
          {RAG_EXPLORER_EXAMPLE_QUESTIONS.map((example) => (
            <button
              key={example}
              type="button"
              onClick={() => setQuestion(example)}
              aria-pressed={question === example}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-left text-[12.5px] font-medium transition-all duration-200",
                "hover:-translate-y-0.5 hover:shadow-md active:translate-y-0",
                question === example
                  ? "border-[var(--color-foreground)] bg-[var(--color-foreground)] text-[var(--color-background)]"
                  : "border-[var(--color-border-strong)] bg-[var(--color-surface)] text-[var(--color-foreground)] hover:border-[var(--color-foreground)]"
              )}
            >
              <span aria-hidden="true" className="text-[var(--color-muted)]">→</span>
              {example}
            </button>
          ))}
        </div>
      </div>

      <Button
        type="submit"
        disabled={!canSubmit}
        className={cn("w-full transition-shadow", canSubmit && question && "shadow-lg")}
        size="lg"
      >
        <Sparkles size={15} />
        {status === "loading" ? "Running pipeline…" : "Run RAG pipeline"}
      </Button>
      {disabledReason ? (
        <p
          className="-mt-1 text-[12px] leading-relaxed text-[var(--color-secondary)]"
          aria-live="polite"
        >
          {disabledReason}
        </p>
      ) : null}
    </Panel>
  );

  const contentPanel = (
    <Panel
      icon={FileText}
      title="2. Your text"
      hint="The document RAG will search. A sample guide is loaded. You can also paste your own docs, an article, or notes."
      action={
        <div className="flex items-center gap-2">
          <MiniButton onClick={() => setContent(sampleContent)}>
            Load sample
          </MiniButton>
          <MiniButton onClick={() => setContent("")}>
            <RotateCcw size={11} />
            Clear
          </MiniButton>
        </div>
      }
    >
      <textarea
        value={content}
        onPaste={handleContentPaste}
        onChange={(event) => {
          const nextValue = event.target.value;
          const isOverLimit = nextValue.length > maxContentChars;
          if (isOverLimit && !contentLimitToastShownRef.current) {
            showToast(`Content limit is ${maxContentChars} characters.`);
            contentLimitToastShownRef.current = true;
          }
          if (!isOverLimit) {
            contentLimitToastShownRef.current = false;
          }
          setContent(nextValue.slice(0, maxContentChars));
        }}
        maxLength={maxContentChars}
        placeholder="Paste the text you want to ask questions about…"
        spellCheck={false}
        className={cn(
          "h-56 w-full resize-y rounded-lg border border-[var(--color-border)] lg:h-64",
          "bg-[var(--color-background)] p-3.5 font-mono text-[12.5px] leading-relaxed",
          "text-[var(--color-foreground)] placeholder:text-[var(--color-muted)]",
          "focus-visible:border-[var(--color-border-strong)] focus-visible:outline-none"
        )}
      />
      <div className="flex items-center justify-between text-[12px] text-[var(--color-muted)]">
        <span>
          {content.trim().split(/\s+/).filter(Boolean).length.toLocaleString()} words
        </span>
        <span>
          {trimmedContentLength.toLocaleString()} / {maxContentChars.toLocaleString()} characters
        </span>
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--color-secondary)]">
            Pipeline settings
          </span>
          {chunkSize !== RAG_EXPLORER_DEFAULT_CHUNK_SIZE ||
          chunkOverlap !== DEFAULT_CHUNK_OVERLAP ||
          topK !== DEFAULT_TOP_K ? (
            <button
              type="button"
              onClick={() => {
                setChunkSize(RAG_EXPLORER_DEFAULT_CHUNK_SIZE);
                setChunkOverlap(DEFAULT_CHUNK_OVERLAP);
                setTopK(DEFAULT_TOP_K);
              }}
              className="rounded border border-[var(--color-border)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--color-secondary)] transition-colors hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]"
            >
              Reset to defaults
            </button>
          ) : (
            <span className="rounded bg-[var(--color-surface-3)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--color-muted)]">
              Defaults
            </span>
          )}
        </div>
        <SettingSlider
          id="chunk-size"
          label="Chunk size"
          value={chunkSize}
          unit="chars"
          min={RAG_EXPLORER_MIN_CHUNK_SIZE}
          max={RAG_EXPLORER_MAX_CHUNK_SIZE}
          step={RAG_EXPLORER_CHUNK_SIZE_STEP}
          onChange={setChunkSize}
          hint="Smaller chunks are more precise. Larger chunks give more context in each one."
        />
        <SettingSlider
          id="chunk-overlap"
          label="Overlap"
          value={Math.min(chunkOverlap, chunkSize - 1)}
          unit="chars"
          min={0}
          max={300}
          step={20}
          onChange={setChunkOverlap}
          hint="Text repeated between neighboring chunks, so an idea is not cut in half."
        />
        <SettingSlider
          id="top-k"
          label="Chunks to retrieve"
          value={topK}
          unit={topK === 1 ? "chunk" : "chunks"}
          min={1}
          max={8}
          step={1}
          onChange={setTopK}
          hint="How many of the best-matching chunks are sent to the AI. This is the top-k setting."
        />
        <p className="text-[11.5px] leading-relaxed text-[var(--color-muted)]">
          Change a setting and run again — the results will show what changed.
        </p>
      </div>
      <p className="text-[11.5px] leading-relaxed text-[var(--color-muted)]">
        Step 3 of the results shows which embedding model was used. The final answer is written by Groq, an AI service.
      </p>
    </Panel>
  );

  return (
    <div className="grid gap-6 pb-16 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,460px)_minmax(0,1fr)]">
      {/*
        Left: inputs. On desktop the column is sticky AND capped to the
        viewport height with its own scroll, so every control (including the
        Run button) stays reachable however long the results get.
      */}
      <div
        className={cn(
          "lg:sticky lg:top-20 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto lg:overscroll-contain",
          "lg:pr-1 lg:[scrollbar-gutter:stable] lg:[scrollbar-width:thin]"
        )}
      >
        <h2 className="mb-3 text-[20px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">
          RAG Explorer
        </h2>
        <form onSubmit={handleRun} className="flex flex-col gap-4">
          {questionPanel}
          {contentPanel}
        </form>
      </div>

      {/* Toasts */}
      <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="rounded-md border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-2 text-[12.5px] text-[var(--color-foreground)] shadow-lg"
          >
            {toast.message}
          </div>
        ))}
      </div>

      {/* Right: results */}
      <div ref={resultsRef} className="min-w-0 scroll-mt-20">
        {status === "idle" ? (
          <div className="flex flex-col gap-4">
            <PipelineOverview />
            <div className="rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)]/40 p-8 text-center">
              <p className="text-[14px] text-[var(--color-foreground)]">
                Ask a question and click &ldquo;Run RAG pipeline&rdquo;.
              </p>
              <p className="mx-auto mt-1.5 max-w-md text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
                You&apos;ll get the answer first, then all {RAG_PIPELINE_STAGES.length}{" "}
                steps that produced it — each explained in one line.
              </p>
            </div>
          </div>
        ) : null}

        {status === "error" && error ? (
          <div
            role="alert"
            className="mb-4 flex flex-col gap-3 rounded-xl border border-amber-400/40 bg-[var(--color-surface)] p-5"
          >
            <span className="flex items-center gap-2 text-[14px] font-medium text-[var(--color-foreground)]">
              <TriangleAlert size={15} className="text-amber-400" />
              The pipeline couldn&apos;t run
            </span>
            <p className="text-[13px] leading-relaxed text-[var(--color-secondary)]">
              {error}
            </p>
            <button
              type="button"
              onClick={() => void runPipeline()}
              disabled={!canSubmit}
              className="inline-flex items-center gap-1.5 self-start rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface-3)] px-3 py-1.5 text-[12.5px] font-medium text-[var(--color-foreground)] transition-colors hover:bg-[var(--color-surface-2)] disabled:opacity-50"
            >
              <RotateCcw size={13} />
              Try again
            </button>
          </div>
        ) : null}

        {status === "loading" ? (
          <div className="flex flex-col gap-4">
            <PipelineOverview activeStage={loadingStage} />
            <div
              className="flex flex-col items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-8 text-center"
              aria-live="polite"
            >
              <div className="flex items-center gap-3 text-[13.5px] text-[var(--color-foreground)]">
                <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-[var(--color-border-strong)] border-t-[var(--color-foreground)]" />
                Step {loadingStage + 1} of {RAG_PIPELINE_STAGES.length}:{" "}
                {loadingMessage}
              </div>
              <p className="text-[12px] text-[var(--color-muted)]">
                This can take up to a minute the first time.
              </p>
            </div>
          </div>
        ) : null}

        {status === "done" && result ? (
          <div className="flex flex-col gap-4">
            <PipelineOverview complete linkable />
            <ResultsView
              result={result}
              onRetry={() => void runPipeline()}
              afterAnswer={
                <RunComparison previous={previousResult} current={result} />
              }
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}

/**
 * The bundled sample is longer than the content limit. Cut it at the last
 * section heading that fits, so the sample ends cleanly instead of mid-sentence
 * and leaves room under the limit.
 */
function fitSampleToLimit(text: string, maxChars: number): string {
  const trimmed = text.trim();
  if (trimmed.length <= maxChars) return trimmed;
  const lastSection = trimmed.lastIndexOf("\n## ", maxChars);
  if (lastSection > maxChars / 2) return trimmed.slice(0, lastSection).trim();
  const lastParagraph = trimmed.lastIndexOf("\n\n", maxChars);
  return trimmed.slice(0, lastParagraph > 0 ? lastParagraph : maxChars).trim();
}

function SettingSlider({
  id,
  label,
  value,
  unit,
  min,
  max,
  step,
  onChange,
  hint,
}: {
  id: string;
  label: string;
  value: number;
  unit: string;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  hint: string;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="text-[12.5px] text-[var(--color-foreground)]">
          {label}
        </label>
        <span className="font-mono text-[12px] font-medium text-[var(--color-foreground)]">
          {value} {unit}
        </span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="w-full accent-[var(--color-foreground)]"
      />
      <p className="text-[11.5px] leading-relaxed text-[var(--color-muted)]">{hint}</p>
    </div>
  );
}

function Panel({
  icon: Icon,
  title,
  hint,
  action,
  children,
}: {
  icon: typeof FileText;
  title: string;
  hint: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <Icon size={15} className="text-[var(--color-muted)]" />
          <h2 className="text-[14px] font-medium text-[var(--color-foreground)]">
            {title}
          </h2>
        </div>
        {action}
      </div>
      <p className="text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
        {hint}
      </p>
      {children}
    </div>
  );
}

function MiniButton({
  onClick,
  children,
}: {
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1 rounded-md border border-[var(--color-border)] px-2 py-1 text-[11px] font-medium",
        "text-[var(--color-secondary)] transition-colors",
        "hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]"
      )}
    >
      {children}
    </button>
  );
}
