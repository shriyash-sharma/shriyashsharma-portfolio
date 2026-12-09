"use client";

import { useState } from "react";

/** Pick a multi-agent pattern and see it drawn as a simple box-and-arrow diagram. */

type NodeKind = "user" | "agent" | "lead" | "tool" | "check";
type DiagramNode = { id: string; label: string; x: number; y: number; kind: NodeKind };
type DiagramEdge = { from: string; to: string; label?: string; dashed?: boolean };

type Pattern = {
  id: string;
  name: string;
  oneLine: string;
  howItWorks: string;
  useWhen: string;
  watchOut: string;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
};

const W = 640;
const H = 300;
const BOX_W = 124;
const BOX_H = 44;

const PATTERNS: Pattern[] = [
  {
    id: "single",
    name: "Single agent loop",
    oneLine: "One model, a set of tools, and a loop.",
    howItWorks:
      "The model reads the task and picks a tool. Your code runs the tool and sends back the result. The model looks at the result and decides what to do next. This repeats until the model says it is done.",
    useWhen:
      "Start here. Most tasks need only this. It is the easiest to build and the easiest to debug.",
    watchOut:
      "Long tasks fill up the context window with tool results. Set a limit on the number of steps so a confused agent cannot loop forever.",
    nodes: [
      { id: "u", label: "Your task", x: 90, y: 150, kind: "user" },
      { id: "a", label: "Agent", x: 320, y: 150, kind: "agent" },
      { id: "t1", label: "Search tool", x: 550, y: 70, kind: "tool" },
      { id: "t2", label: "File tool", x: 550, y: 150, kind: "tool" },
      { id: "t3", label: "Calculator", x: 550, y: 230, kind: "tool" },
    ],
    edges: [
      { from: "u", to: "a", label: "goal" },
      { from: "a", to: "t1" },
      { from: "a", to: "t2" },
      { from: "a", to: "t3" },
    ],
  },
  {
    id: "orchestrator",
    name: "Lead agent with subagents",
    oneLine: "A lead agent splits the work and hands parts to helpers.",
    howItWorks:
      "The lead agent plans the work and sends each part to a subagent. A subagent is a helper agent with its own fresh context window and often its own smaller set of tools. Each one does its part and sends back a short summary. The lead combines the summaries into the final answer.",
    useWhen:
      "The task has parts that can be done on their own, like researching several topics. Each helper keeps its messy search work out of the lead's context.",
    watchOut:
      "Subagents do not see the lead's conversation. Give each one a clear, complete brief. More agents also means more tokens and more cost.",
    nodes: [
      { id: "u", label: "Your task", x: 90, y: 150, kind: "user" },
      { id: "l", label: "Lead agent", x: 300, y: 150, kind: "lead" },
      { id: "s1", label: "Subagent A", x: 530, y: 60, kind: "agent" },
      { id: "s2", label: "Subagent B", x: 530, y: 150, kind: "agent" },
      { id: "s3", label: "Subagent C", x: 530, y: 240, kind: "agent" },
    ],
    edges: [
      { from: "u", to: "l" },
      { from: "l", to: "s1", label: "brief" },
      { from: "l", to: "s2" },
      { from: "l", to: "s3" },
    ],
  },
  {
    id: "pipeline",
    name: "Pipeline (chain)",
    oneLine: "Fixed steps, one after another.",
    howItWorks:
      "Each step is its own model call with its own prompt. The output of one step becomes the input of the next. Your code can check the output between steps and stop if something looks wrong.",
    useWhen:
      "You already know the steps, like draft, then translate, then format. Each call has a small, focused job, which makes it more accurate.",
    watchOut:
      "A mistake early on flows into every later step. Add simple checks between steps.",
    nodes: [
      { id: "u", label: "Input", x: 70, y: 150, kind: "user" },
      { id: "a1", label: "Step 1: Draft", x: 215, y: 150, kind: "agent" },
      { id: "c", label: "Check", x: 360, y: 150, kind: "check" },
      { id: "a2", label: "Step 2: Edit", x: 505, y: 150, kind: "agent" },
    ],
    edges: [
      { from: "u", to: "a1" },
      { from: "a1", to: "c" },
      { from: "c", to: "a2", label: "ok" },
    ],
  },
  {
    id: "parallel",
    name: "Parallel, then merge",
    oneLine: "Several agents do the same kind of job at once. One step merges.",
    howItWorks:
      "Your code sends the same input, or different slices of it, to several model calls at the same time. A final step merges the answers. Sometimes it takes a vote.",
    useWhen:
      "The work splits cleanly and speed matters. Or you want several opinions, like three reviewers looking at one piece of code.",
    watchOut:
      "Merging is the hard part. Decide up front how to settle disagreements.",
    nodes: [
      { id: "u", label: "Input", x: 80, y: 150, kind: "user" },
      { id: "a1", label: "Worker 1", x: 320, y: 60, kind: "agent" },
      { id: "a2", label: "Worker 2", x: 320, y: 150, kind: "agent" },
      { id: "a3", label: "Worker 3", x: 320, y: 240, kind: "agent" },
      { id: "m", label: "Merge", x: 550, y: 150, kind: "lead" },
    ],
    edges: [
      { from: "u", to: "a1" },
      { from: "u", to: "a2" },
      { from: "u", to: "a3" },
      { from: "a1", to: "m" },
      { from: "a2", to: "m" },
      { from: "a3", to: "m" },
    ],
  },
  {
    id: "router",
    name: "Router",
    oneLine: "A first step decides which specialist handles the request.",
    howItWorks:
      "A small, fast model call reads the request and picks a category. Your code then sends the request to the agent or prompt built for that category.",
    useWhen:
      "Requests come in clear types, like billing, tech support and sales. Each specialist can have a short, focused prompt.",
    watchOut:
      "A wrong route sends the user to the wrong expert. Add a fallback for requests that fit no category.",
    nodes: [
      { id: "u", label: "Request", x: 80, y: 150, kind: "user" },
      { id: "r", label: "Router", x: 280, y: 150, kind: "check" },
      { id: "a1", label: "Billing agent", x: 520, y: 60, kind: "agent" },
      { id: "a2", label: "Support agent", x: 520, y: 150, kind: "agent" },
      { id: "a3", label: "Fallback", x: 520, y: 240, kind: "agent" },
    ],
    edges: [
      { from: "u", to: "r" },
      { from: "r", to: "a1" },
      { from: "r", to: "a2" },
      { from: "r", to: "a3", dashed: true },
    ],
  },
  {
    id: "evaluator",
    name: "Writer and reviewer",
    oneLine: "One agent writes. Another checks it and sends it back with notes.",
    howItWorks:
      "The writer makes a first version. The reviewer scores it against clear rules and lists what to fix. The writer tries again. The loop stops when the reviewer is happy or after a set number of rounds.",
    useWhen:
      "You can say clearly what good looks like, and a second pass makes a real difference. Code that must pass tests is a good fit.",
    watchOut:
      "Always cap the rounds. A reviewer with vague rules can keep asking for changes forever.",
    nodes: [
      { id: "u", label: "Task", x: 80, y: 150, kind: "user" },
      { id: "w", label: "Writer", x: 300, y: 150, kind: "agent" },
      { id: "r", label: "Reviewer", x: 530, y: 150, kind: "check" },
    ],
    edges: [
      { from: "u", to: "w" },
      { from: "w", to: "r", label: "draft" },
      { from: "r", to: "w", label: "notes", dashed: true },
    ],
  },
];

const KIND_STYLE: Record<NodeKind, { fill: string; stroke: string }> = {
  user: { fill: "rgba(148,163,184,0.15)", stroke: "#94a3b8" },
  agent: { fill: "rgba(56,189,248,0.15)", stroke: "#38bdf8" },
  lead: { fill: "rgba(168,85,247,0.15)", stroke: "#a855f7" },
  tool: { fill: "rgba(16,185,129,0.15)", stroke: "#10b981" },
  check: { fill: "rgba(245,158,11,0.15)", stroke: "#f59e0b" },
};

function edgePoints(from: DiagramNode, to: DiagramNode, offset: number) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const clip = (ux: number, uy: number) => {
    const tx = ux === 0 ? Infinity : BOX_W / 2 / Math.abs(ux);
    const ty = uy === 0 ? Infinity : BOX_H / 2 / Math.abs(uy);
    return Math.min(tx, ty);
  };
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  // Shift parallel edges (A→B and B→A) apart so both stay visible.
  const nx = -uy * offset;
  const ny = ux * offset;
  const s = clip(ux, uy);
  return {
    x1: from.x + ux * s + nx,
    y1: from.y + uy * s + ny,
    x2: to.x - ux * (s + 4) + nx,
    y2: to.y - uy * (s + 4) + ny,
  };
}

export function MultiAgentPatterns() {
  const [patternId, setPatternId] = useState(PATTERNS[0].id);
  const pattern = PATTERNS.find((p) => p.id === patternId) ?? PATTERNS[0];
  const byId = new Map(pattern.nodes.map((n) => [n.id, n]));

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
      <div role="tablist" aria-label="Agent patterns" className="flex flex-wrap gap-2">
        {PATTERNS.map((p) => (
          <button
            key={p.id}
            type="button"
            role="tab"
            aria-selected={p.id === pattern.id}
            onClick={() => setPatternId(p.id)}
            className={`rounded-full border px-3 py-1.5 text-[12.5px] transition-colors ${
              p.id === pattern.id
                ? "border-[var(--color-foreground)] bg-[var(--color-foreground)] text-[var(--color-background)]"
                : "border-[var(--color-border)] text-[var(--color-secondary)] hover:border-[var(--color-border-strong)]"
            }`}
          >
            {p.name}
          </button>
        ))}
      </div>

      <p className="text-[15px] font-medium text-[var(--color-foreground)]">{pattern.oneLine}</p>

      <div className="overflow-x-auto rounded-lg border border-[var(--color-border)] bg-[var(--color-background)]">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="h-auto w-full min-w-[520px]"
          role="img"
          aria-label={`Diagram: ${pattern.name}. ${pattern.oneLine}`}
        >
          <defs>
            <marker id="ma-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--color-muted)" />
            </marker>
          </defs>
          {pattern.edges.map((edge) => {
            const from = byId.get(edge.from);
            const to = byId.get(edge.to);
            if (!from || !to) return null;
            const twoWay = pattern.edges.some((e) => e.from === edge.to && e.to === edge.from);
            const p = edgePoints(from, to, twoWay ? 9 : 0);
            return (
              <g key={`${edge.from}-${edge.to}`}>
                <line
                  x1={p.x1}
                  y1={p.y1}
                  x2={p.x2}
                  y2={p.y2}
                  stroke="var(--color-muted)"
                  strokeWidth={1.6}
                  strokeDasharray={edge.dashed ? "5 4" : undefined}
                  markerEnd="url(#ma-arrow)"
                />
                {edge.label ? (
                  <text
                    x={(p.x1 + p.x2) / 2}
                    y={(p.y1 + p.y2) / 2 + (twoWay && edge.dashed ? 18 : -7)}
                    textAnchor="middle"
                    fontSize={12}
                    fill="var(--color-muted)"
                  >
                    {edge.label}
                  </text>
                ) : null}
              </g>
            );
          })}
          {pattern.nodes.map((node) => {
            const style = KIND_STYLE[node.kind];
            return (
              <g key={node.id}>
                <rect
                  x={node.x - BOX_W / 2}
                  y={node.y - BOX_H / 2}
                  width={BOX_W}
                  height={BOX_H}
                  rx={10}
                  fill={style.fill}
                  stroke={style.stroke}
                  strokeWidth={1.5}
                />
                <text
                  x={node.x}
                  y={node.y + 4.5}
                  textAnchor="middle"
                  fontSize={13}
                  fontWeight={500}
                  fill="var(--color-foreground)"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <dl className="grid gap-3 text-[13.5px] leading-relaxed sm:grid-cols-3">
        <div className="flex flex-col gap-1">
          <dt className="font-medium text-[var(--color-foreground)]">How it works</dt>
          <dd className="text-[var(--color-secondary)]">{pattern.howItWorks}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="font-medium text-[var(--color-foreground)]">Use it when</dt>
          <dd className="text-[var(--color-secondary)]">{pattern.useWhen}</dd>
        </div>
        <div className="flex flex-col gap-1">
          <dt className="font-medium text-[var(--color-foreground)]">Watch out for</dt>
          <dd className="text-[var(--color-secondary)]">{pattern.watchOut}</dd>
        </div>
      </dl>
    </div>
  );
}
