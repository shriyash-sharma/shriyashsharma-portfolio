"use client";

import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import { scoreToolDefinition } from "@/lib/ai-lab-learn/tool-description-score";

/** Write a tool definition and get instant feedback from simple checks. */

const PRESETS = {
  weak: {
    label: "Weak example",
    name: "search",
    description: "Searches stuff.",
    schema: `{
  "type": "object",
  "properties": {
    "q": { "type": "string" }
  }
}`,
  },
  strong: {
    label: "Strong example",
    name: "search_help_articles",
    description:
      "Searches the public help center and returns up to 5 matching articles, each with a title, a link and a two-line summary. Use this when the user asks how to do something in the product, for example \"how do I reset my password\". Do not use it for questions about a specific order or account. Use get_order_status for those instead.",
    schema: `{
  "type": "object",
  "properties": {
    "query": {
      "type": "string",
      "description": "What the user wants to do, in plain words, such as 'reset password'."
    },
    "max_results": {
      "type": "integer",
      "description": "How many articles to return, from 1 to 5. Default is 3."
    }
  },
  "required": ["query"]
}`,
  },
} as const;

export function ToolDescriptionLab() {
  const [name, setName] = useState<string>(PRESETS.weak.name);
  const [description, setDescription] = useState<string>(PRESETS.weak.description);
  const [schema, setSchema] = useState<string>(PRESETS.weak.schema);

  const result = useMemo(() => scoreToolDefinition(name, description, schema), [name, description, schema]);
  const tone =
    result.score >= 80
      ? "text-emerald-600 dark:text-emerald-400"
      : result.score >= 50
        ? "text-amber-600 dark:text-amber-400"
        : "text-rose-600 dark:text-rose-400";
  const verdict =
    result.score >= 80
      ? "Clear. A model would know when to pick this tool."
      : result.score >= 50
        ? "Getting there. Fix the items marked with a cross."
        : "Too vague. A model would have to guess when to use it.";

  function load(key: keyof typeof PRESETS) {
    setName(PRESETS[key].name);
    setDescription(PRESETS[key].description);
    setSchema(PRESETS[key].schema);
  }

  const field =
    "w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-2.5 text-[13px] leading-relaxed text-[var(--color-foreground)] focus:border-[var(--color-border-strong)] focus:outline-none";

  return (
    <div className="grid gap-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <div className="flex min-w-0 flex-col gap-3 text-[13px] text-[var(--color-secondary)]">
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(PRESETS) as Array<keyof typeof PRESETS>).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => load(key)}
              className="rounded-full border border-[var(--color-border)] px-3 py-1 text-[12.5px] text-[var(--color-secondary)] hover:border-[var(--color-border-strong)]"
            >
              Load {PRESETS[key].label.toLowerCase()}
            </button>
          ))}
        </div>
        <label className="flex flex-col gap-1">
          <span className="font-medium text-[var(--color-foreground)]">Tool name</span>
          <input className={`${field} font-mono`} value={name} onChange={(e) => setName(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-medium text-[var(--color-foreground)]">Description</span>
          <textarea
            className={`${field} min-h-[130px] resize-y`}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="font-medium text-[var(--color-foreground)]">Input schema (JSON)</span>
          <textarea
            className={`${field} min-h-[170px] resize-y font-mono text-[12px]`}
            value={schema}
            spellCheck={false}
            onChange={(e) => setSchema(e.target.value)}
          />
        </label>
      </div>

      <div className="flex min-w-0 flex-col gap-3">
        <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-4" aria-live="polite">
          <p className="text-[12px] uppercase tracking-[0.1em] text-[var(--color-muted)]">Score</p>
          <p className={`text-[36px] font-medium tabular-nums leading-tight ${tone}`}>{result.score}/100</p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--color-border)]">
            <div className={`h-full rounded-full bg-current transition-all ${tone}`} style={{ width: `${result.score}%` }} />
          </div>
          <p className="mt-2 text-[13px] text-[var(--color-secondary)]">{verdict}</p>
        </div>
        <ul className="flex flex-col gap-2">
          {result.checks.map((check) => (
            <li key={check.id} className="flex gap-2 text-[13px] leading-relaxed">
              {check.passed ? (
                <Check size={16} className="mt-0.5 shrink-0 text-emerald-500" aria-label="Passed" />
              ) : (
                <X size={16} className="mt-0.5 shrink-0 text-rose-500" aria-label="Not yet" />
              )}
              <span className="flex flex-col">
                <span className="text-[var(--color-foreground)]">{check.label}</span>
                {!check.passed ? <span className="text-[12.5px] text-[var(--color-secondary)]">{check.tip}</span> : null}
              </span>
            </li>
          ))}
        </ul>
        <p className="text-[12px] leading-relaxed text-[var(--color-muted)]">
          These checks look for simple signals in your text. They are a rough guide, not a
          real test. The real test is whether the model picks the right tool in your app.
        </p>
      </div>
    </div>
  );
}
