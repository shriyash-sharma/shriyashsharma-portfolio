"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bot,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  RotateCcw,
  TriangleAlert,
  Wrench,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { AGENT_TASKS, type AgentStep, type AgentStepKind } from "@/lib/ai-lab/agent-simulator";

const PLAY_INTERVAL_MS = 1600;

const KIND_LABEL: Record<AgentStepKind, string> = {
  plan: "Think",
  tool: "Tool call",
  observation: "Result",
  error: "Error",
  answer: "Answer",
};

const KIND_STYLE: Record<AgentStepKind, string> = {
  plan: "border-sky-400/40 text-sky-300",
  tool: "border-violet-400/40 text-violet-300",
  observation: "border-emerald-400/40 text-emerald-300",
  error: "border-amber-400/50 text-amber-300",
  answer: "border-[var(--color-border-strong)] text-[var(--color-foreground)]",
};

export function AiAgentSimulator() {
  const [taskId, setTaskId] = React.useState(AGENT_TASKS[0].id);
  const [step, setStep] = React.useState(0);
  const [playing, setPlaying] = React.useState(false);

  const task = AGENT_TASKS.find((item) => item.id === taskId) ?? AGENT_TASKS[0];
  const last = task.steps.length - 1;
  const current = task.steps[step];
  const activeTool = current.tool ?? (step > 0 ? task.steps[step - 1].tool : undefined);
  const toolCalls = task.steps.slice(0, step + 1).filter((item) => item.kind === "tool").length;
  const errors = task.steps.slice(0, step + 1).filter((item) => item.kind === "error").length;

  // Autoplay: advance one step at a time; state changes happen in the timer
  // callback (not synchronously in the effect).
  React.useEffect(() => {
    if (!playing || step >= last) return;
    const timer = window.setTimeout(() => {
      const next = step + 1;
      setStep(next);
      if (next >= last) setPlaying(false);
    }, PLAY_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [playing, step, last]);

  function chooseTask(id: string) {
    setTaskId(id);
    setStep(0);
    setPlaying(false);
  }

  function togglePlay() {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (step >= last) setStep(0);
    setPlaying(true);
  }

  return (
    <div className="flex flex-col gap-6 pb-16">
      <Panel icon={Bot} title="1. Give the agent a task" hint="An agent is an AI that can use tools, like a calendar or a calculator, to get a job done. Each task here is a scripted run. Step through it, or press Play.">
        <div className="flex flex-wrap gap-1.5">
          {AGENT_TASKS.map((item) => (
            <Chip key={item.id} active={item.id === task.id} onClick={() => chooseTask(item.id)}>
              {item.title}
            </Chip>
          ))}
        </div>
        <p className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2 text-[13px] text-[var(--color-foreground)]">
          <span className="text-[var(--color-muted)]">User: </span>
          {task.request}
        </p>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Current step */}
        <section className="flex flex-col gap-4 lg:col-span-7">
          <div className="flex flex-col gap-3 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[12px] text-[var(--color-secondary)]">
                Step {step + 1} of {task.steps.length}
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <ControlButton label="Back" onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0}>
                  <ChevronLeft size={14} />
                  Back
                </ControlButton>
                <ControlButton label={playing ? "Pause" : "Play"} onClick={togglePlay}>
                  {playing ? <Pause size={13} /> : <Play size={13} />}
                  {playing ? "Pause" : step >= last ? "Replay" : "Play"}
                </ControlButton>
                <ControlButton label="Next" onClick={() => setStep((s) => Math.min(last, s + 1))} disabled={step >= last}>
                  Next
                  <ChevronRight size={14} />
                </ControlButton>
                <ControlButton label="Restart" onClick={() => { setStep(0); setPlaying(false); }}>
                  <RotateCcw size={13} />
                </ControlButton>
              </div>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--color-surface-3)]">
              <div
                className="h-full rounded-full bg-[var(--color-foreground)] transition-all duration-300"
                style={{ width: `${((step + 1) / task.steps.length) * 100}%` }}
              />
            </div>
            <StepDetail step={current} />
            {current.kind === "error" ? (
              <p className="flex items-start gap-2 rounded-lg border border-amber-400/40 bg-amber-400/5 p-3 text-[12.5px] leading-relaxed text-[var(--color-foreground)]">
                <TriangleAlert size={15} className="mt-0.5 shrink-0 text-amber-400" />
                <span>
                  Something went wrong. That&apos;s normal. Watch what the agent does
                  next. It reads the error and tries again. It doesn&apos;t make up an answer.
                </span>
              </p>
            ) : null}
            {current.kind === "answer" ? (
              <p className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] p-3 text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
                <span className="font-medium text-[var(--color-foreground)]">What this shows: </span>
                {task.lesson} It used tools {toolCalls} times{errors ? ` and got past ${errors} ${errors === 1 ? "problem" : "problems"}` : ""}.
              </p>
            ) : null}
          </div>

          <Panel icon={Wrench} title="Tools this agent can use" hint="The AI never runs these itself. It asks for one, the app runs it, and the result goes back to the AI.">
            <ul className="flex flex-col gap-1.5">
              {task.tools.map((tool) => (
                <li
                  key={tool.name}
                  className={cn(
                    "flex items-baseline gap-2 rounded-md border px-2.5 py-2 transition-colors",
                    activeTool === tool.name
                      ? "border-violet-400/50 bg-violet-400/5"
                      : "border-[var(--color-border)] bg-[var(--color-background)]"
                  )}
                >
                  <code className="shrink-0 font-mono text-[12px] text-[var(--color-foreground)]">{tool.name}</code>
                  <span className="text-[12px] text-[var(--color-secondary)]">{tool.description}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </section>

        {/* Timeline */}
        <section className="lg:col-span-5">
          <Panel icon={Bot} title="Every step" hint="The agent thinks, uses a tool and reads the result. It repeats this until it can answer. Click any step to jump to it.">
            <ol className="flex flex-col gap-1">
              {task.steps.map((item, index) => (
                <li key={`${item.title}-${index}`}>
                  <button
                    type="button"
                    onClick={() => { setStep(index); setPlaying(false); }}
                    aria-current={index === step ? "step" : undefined}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-md border px-2.5 py-2 text-left transition-colors",
                      index === step
                        ? "border-[var(--color-border-strong)] bg-[var(--color-surface-3)]"
                        : index < step
                          ? "border-[var(--color-border)] bg-[var(--color-background)]"
                          : "border-dashed border-[var(--color-border)] bg-transparent opacity-60"
                    )}
                  >
                    <span className="w-5 shrink-0 font-mono text-[11px] text-[var(--color-muted)]">{index + 1}</span>
                    <span className={cn("shrink-0 rounded border px-1.5 py-0.5 text-[11px] font-medium", KIND_STYLE[item.kind])}>
                      {KIND_LABEL[item.kind]}
                    </span>
                    <span className="min-w-0 truncate text-[12.5px] text-[var(--color-foreground)]">{item.title}</span>
                  </button>
                </li>
              ))}
            </ol>
          </Panel>
        </section>
      </div>

      <section className="grid gap-4 lg:grid-cols-2">
        <article className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
          <h2 className="text-[14px] font-medium text-[var(--color-foreground)]">How agents work</h2>
          <ul className="mt-2 flex flex-col gap-2 text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
            <li><strong className="text-[var(--color-foreground)]">Think.</strong> The AI looks at the task and what it has learned so far, and picks its next move.</li>
            <li><strong className="text-[var(--color-foreground)]">Use a tool.</strong> It asks for a tool and says exactly what to give it. Your app runs the tool.</li>
            <li><strong className="text-[var(--color-foreground)]">Read the result.</strong> The result, or the error, goes back to the AI. Then it starts again, until it can answer.</li>
          </ul>
          <p className="mt-3 text-[11.5px] leading-relaxed text-[var(--color-muted)]">
            This is a scripted demo. No AI or real tool is used, and the tool results are made up for the example.
          </p>
        </article>
        <article className="flex flex-col rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
          <h2 className="text-[14px] font-medium text-[var(--color-foreground)]">Where this fits</h2>
          <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
            Agents use everything else in the AI Lab. Prompts give them their rules. Search gives them facts. The context window, which is how much text the AI can see at once, limits how much of the run it can remember.
          </p>
          <Link
            href="/ai-lab"
            className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[13px] font-medium text-[var(--color-foreground)] underline-offset-4 hover:underline"
          >
            Back to all AI Lab tools
            <ArrowRight size={14} />
          </Link>
        </article>
      </section>
    </div>
  );
}

function StepDetail({ step }: { step: AgentStep }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <span className={cn("rounded border px-2 py-0.5 text-[11.5px] font-medium", KIND_STYLE[step.kind])}>
          {KIND_LABEL[step.kind]}
        </span>
        <span className="text-[15px] font-medium text-[var(--color-foreground)]">{step.title}</span>
      </div>
      <p className="text-[14px] leading-relaxed text-[var(--color-foreground)]">{step.text}</p>
      {step.tool ? (
        <CodeBlock label={`Sent to ${step.tool}`} value={step.args ?? {}} />
      ) : null}
      {step.result ? (
        <CodeBlock label={step.kind === "error" ? "What went wrong" : "What the tool sent back"} value={step.result} />
      ) : null}
    </div>
  );
}

function CodeBlock({ label, value }: { label: string; value: unknown }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--color-secondary)]">{label}</span>
      <pre className="overflow-x-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-3 font-mono text-[12px] leading-relaxed text-[var(--color-secondary)]">
        {JSON.stringify(value, null, 2)}
      </pre>
    </div>
  );
}

function ControlButton({
  label,
  onClick,
  disabled = false,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="inline-flex h-8 items-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2.5 text-[12px] text-[var(--color-foreground)] transition-colors hover:border-[var(--color-border-strong)] disabled:opacity-40"
    >
      {children}
    </button>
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
  icon: typeof Bot;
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
