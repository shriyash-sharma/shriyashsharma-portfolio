"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowRight, Check, ListChecks, MessageSquareText, X } from "lucide-react";
import { cn } from "@/lib/utils/cn";
import {
  PROMPT_TASKS,
  PROMPT_VARIANTS,
  type PromptRun,
  type PromptVariantId,
} from "@/lib/ai-lab/prompt-lab";

function score(run: PromptRun): number {
  return run.checks.filter((check) => check.ok).length;
}

export function PromptEngineeringLab() {
  const [taskId, setTaskId] = React.useState(PROMPT_TASKS[0].id);
  const [left, setLeft] = React.useState<PromptVariantId>("plain");
  const [right, setRight] = React.useState<PromptVariantId>("format");

  const task = PROMPT_TASKS.find((item) => item.id === taskId) ?? PROMPT_TASKS[0];
  const leftRun = task.runs[left];
  const rightRun = task.runs[right];
  const leftScore = score(leftRun);
  const rightScore = score(rightRun);
  const total = leftRun.checks.length;
  const variantLabel = (id: PromptVariantId) =>
    PROMPT_VARIANTS.find((variant) => variant.id === id)?.label ?? id;

  return (
    <div className="flex flex-col gap-6 pb-16">
      <Panel
        icon={MessageSquareText}
        title="1. Pick a task"
        hint="A prompt is the message you send to the AI. Each task below is answered with five prompts. Each prompt adds one change to the one before it."
      >
        <div className="flex flex-wrap gap-1.5">
          {PROMPT_TASKS.map((item) => (
            <Chip key={item.id} active={item.id === task.id} onClick={() => setTaskId(item.id)}>
              {item.title}
            </Chip>
          ))}
        </div>
        <p className="text-[12.5px] text-[var(--color-secondary)]">
          <span className="font-medium text-[var(--color-foreground)]">Goal: </span>
          {task.goal}
        </p>
      </Panel>

      {/* Verdict */}
      <section
        className="rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-4 sm:p-5"
        aria-live="polite"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-[15px] font-medium text-[var(--color-foreground)]">
            {rightScore > leftScore
              ? `“${variantLabel(right)}” scores better: ${rightScore} of ${total} checks, against ${leftScore} of ${total}`
              : rightScore < leftScore
                ? `“${variantLabel(right)}” scores worse here: ${rightScore} of ${total} checks, against ${leftScore} of ${total}`
                : `Same score: ${rightScore} of ${total} checks each`}
          </span>
        </div>
        <p className="mt-2 text-[13px] leading-relaxed text-[var(--color-secondary)]">
          {rightRun.lesson}
        </p>
      </section>

      {/* Side by side */}
      <div className="grid gap-4 lg:grid-cols-2">
        <RunColumn
          side="A"
          selected={left}
          onSelect={setLeft}
          run={leftRun}
        />
        <RunColumn
          side="B"
          selected={right}
          onSelect={setRight}
          run={rightRun}
        />
      </div>

      {/* All techniques at a glance */}
      <Panel
        icon={ListChecks}
        title="What each change did"
        hint="Click a row to show it in column B."
      >
        <ol className="flex flex-col gap-1.5">
          {PROMPT_VARIANTS.map((variant, index) => {
            const run = task.runs[variant.id];
            return (
              <li key={variant.id}>
                <button
                  type="button"
                  onClick={() => setRight(variant.id)}
                  className={cn(
                    "flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors",
                    variant.id === right
                      ? "border-[var(--color-border-strong)] bg-[var(--color-surface-3)]"
                      : "border-[var(--color-border)] bg-[var(--color-background)] hover:border-[var(--color-border-strong)]"
                  )}
                >
                  <span className="w-5 shrink-0 font-mono text-[11.5px] text-[var(--color-muted)]">{index + 1}</span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-[13px] font-medium text-[var(--color-foreground)]">
                      {variant.label}
                      <span className="ml-2 font-normal text-[var(--color-muted)]">{variant.adds}</span>
                    </span>
                    <span className="text-[12.5px] leading-relaxed text-[var(--color-secondary)]">{run.lesson}</span>
                  </span>
                  <span className="shrink-0 font-mono text-[12px] text-[var(--color-secondary)]">
                    {score(run)}/{run.checks.length}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        <p className="text-[11.5px] leading-relaxed text-[var(--color-muted)]">
          These answers were written in advance to show how an AI usually responds. Nothing here is generated live, so a real AI&apos;s wording will be a bit different.
        </p>
      </Panel>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
          <h2 className="text-[14px] font-medium text-[var(--color-foreground)]">Rules of thumb</h2>
          <ul className="mt-2 flex flex-col gap-2 text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
            <li><strong className="text-[var(--color-foreground)]">Say who it&apos;s for.</strong> This sets the tone and length.</li>
            <li><strong className="text-[var(--color-foreground)]">Show an example.</strong> One good example beats a long paragraph of instructions.</li>
            <li><strong className="text-[var(--color-foreground)]">Spell out the layout.</strong> If a program will read the answer, name every field.</li>
            <li><strong className="text-[var(--color-foreground)]">Ask it to think only when it helps.</strong> It helps with maths and logic. It can also break a strict layout.</li>
          </ul>
        </article>
        <article className="flex flex-col rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
          <h2 className="text-[14px] font-medium text-[var(--color-foreground)]">Where this fits</h2>
          <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
            RAG is when an AI looks things up before it answers. There, the prompt holds the text it found, plus rules like &ldquo;answer only from this text&rdquo;. With agents, the prompt tells the AI which tools it can use and how to report back.
          </p>
          <Link
            href="/ai-lab/ai-agent-simulator"
            className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[13px] font-medium text-[var(--color-foreground)] underline-offset-4 hover:underline"
          >
            Next: watch an AI agent use tools
            <ArrowRight size={14} />
          </Link>
        </article>
      </section>
    </div>
  );
}

function RunColumn({
  side,
  selected,
  onSelect,
  run,
}: {
  side: "A" | "B";
  selected: PromptVariantId;
  onSelect: (id: PromptVariantId) => void;
  run: PromptRun;
}) {
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
      <div className="flex flex-col gap-1.5">
        <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--color-secondary)]">
          Prompt {side}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {PROMPT_VARIANTS.map((variant) => (
            <Chip key={variant.id} active={variant.id === selected} onClick={() => onSelect(variant.id)}>
              {variant.label}
            </Chip>
          ))}
        </div>
      </div>
      <details className="group rounded-lg border border-[var(--color-border)] bg-[var(--color-background)]">
        <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2 text-[12px] text-[var(--color-secondary)]">
          Show the prompt
          <span className="transition-transform group-open:rotate-90" aria-hidden>›</span>
        </summary>
        <pre className="max-h-56 overflow-auto whitespace-pre-wrap border-t border-[var(--color-border)] px-3 py-2.5 font-mono text-[11.5px] leading-relaxed text-[var(--color-secondary)]">
          {run.prompt}
        </pre>
      </details>
      <div className="flex flex-col gap-1.5">
        <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--color-secondary)]">
          Answer (written in advance, not live)
        </span>
        <p className="whitespace-pre-wrap rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-3 font-mono text-[12.5px] leading-relaxed text-[var(--color-foreground)]">
          {run.output}
        </p>
      </div>
      <ul className="flex flex-wrap gap-1.5">
        {run.checks.map((check) => (
          <li
            key={check.label}
            className={cn(
              "inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11.5px] font-medium",
              check.ok ? "bg-emerald-400/10 text-emerald-300" : "bg-[#3a221f] text-[#ffb4a8]"
            )}
          >
            {check.ok ? <Check size={11} /> : <X size={11} />}
            {check.label}
          </li>
        ))}
      </ul>
    </section>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-2.5 py-1 text-[12px] transition-colors",
        active
          ? "border-[var(--color-border-strong)] bg-[var(--color-surface-3)] text-[var(--color-foreground)]"
          : "border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]"
      )}
    >
      {children}
    </button>
  );
}

function Panel({
  icon: Icon,
  title,
  hint,
  children,
}: {
  icon: typeof ListChecks;
  title: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
      <div className="mb-3 flex min-w-0 items-start gap-2.5">
        <span className="mt-[1px] inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-muted)]">
          <Icon size={14} />
        </span>
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-[14px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">{title}</h2>
          <p className="text-[12.5px] leading-relaxed text-[var(--color-secondary)]">{hint}</p>
        </div>
      </div>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}
