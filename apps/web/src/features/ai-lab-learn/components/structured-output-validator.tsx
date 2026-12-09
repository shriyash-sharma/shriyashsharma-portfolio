"use client";

import { useMemo, useState } from "react";
import { Check, TriangleAlert, X } from "lucide-react";
import { parseJson, validateJson } from "@/lib/ai-lab-learn/json-schema-lite";

/** Check sample model output against a JSON schema, all in the browser. */

const SCHEMA = `{
  "type": "object",
  "properties": {
    "name": { "type": "string", "minLength": 1 },
    "email": { "type": "string" },
    "plan": { "type": "string", "enum": ["free", "pro", "team"] },
    "seats": { "type": "integer", "minimum": 1 },
    "tags": { "type": "array", "items": { "type": "string" } }
  },
  "required": ["name", "email", "plan", "seats"],
  "additionalProperties": false
}`;

const SAMPLES: Array<{ id: string; label: string; note: string; json: string }> = [
  {
    id: "good",
    label: "Good output",
    note: "Every field is there, with the right type.",
    json: `{
  "name": "Asha Rao",
  "email": "asha@example.com",
  "plan": "pro",
  "seats": 5,
  "tags": ["new", "india"]
}`,
  },
  {
    id: "missing",
    label: "Missing field",
    note: "The model forgot the plan.",
    json: `{
  "name": "Asha Rao",
  "email": "asha@example.com",
  "seats": 5
}`,
  },
  {
    id: "type",
    label: "Wrong type",
    note: "Seats came back as text, not a number.",
    json: `{
  "name": "Asha Rao",
  "email": "asha@example.com",
  "plan": "pro",
  "seats": "five"
}`,
  },
  {
    id: "enum",
    label: "Not an allowed value",
    note: "\"Premium\" is not one of the allowed plans.",
    json: `{
  "name": "Asha Rao",
  "email": "asha@example.com",
  "plan": "Premium",
  "seats": 5
}`,
  },
  {
    id: "extra",
    label: "Extra field",
    note: "The model added a field the schema doesn't list.",
    json: `{
  "name": "Asha Rao",
  "email": "asha@example.com",
  "plan": "team",
  "seats": 12,
  "notes": "Wants a demo next week"
}`,
  },
  {
    id: "chatty",
    label: "Text around the JSON",
    note: "A friendly sentence before the JSON breaks the parser.",
    json: `Sure! Here is the data you asked for:
{
  "name": "Asha Rao",
  "email": "asha@example.com",
  "plan": "pro",
  "seats": 5
}`,
  },
];

export function StructuredOutputValidator() {
  const [schemaText, setSchemaText] = useState(SCHEMA);
  const [sampleId, setSampleId] = useState(SAMPLES[0].id);
  const [outputText, setOutputText] = useState(SAMPLES[0].json);

  const result = useMemo(() => {
    const schema = parseJson(schemaText);
    if (!schema.ok) return { kind: "schema-error" as const, message: schema.error };
    const output = parseJson(outputText);
    if (!output.ok) return { kind: "parse-error" as const, message: output.error };
    const errors = validateJson(output.value, schema.value as Record<string, unknown>);
    return errors.length
      ? { kind: "invalid" as const, errors }
      : { kind: "valid" as const };
  }, [schemaText, outputText]);

  const sample = SAMPLES.find((s) => s.id === sampleId);

  const area =
    "min-h-[260px] w-full resize-y rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-3 font-mono text-[12px] leading-relaxed text-[var(--color-foreground)] focus:border-[var(--color-border-strong)] focus:outline-none";

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
      <div className="flex flex-col gap-2">
        <p className="text-[12px] font-medium uppercase tracking-[0.1em] text-[var(--color-muted)]">
          Pick a sample reply from the model
        </p>
        <div className="flex flex-wrap gap-1.5">
          {SAMPLES.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={s.id === sampleId}
              onClick={() => {
                setSampleId(s.id);
                setOutputText(s.json);
              }}
              className={`rounded-full border px-3 py-1 text-[12.5px] ${
                s.id === sampleId
                  ? "border-[var(--color-foreground)] bg-[var(--color-foreground)] text-[var(--color-background)]"
                  : "border-[var(--color-border)] text-[var(--color-secondary)] hover:border-[var(--color-border-strong)]"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
        {sample ? (
          <p className="text-[13px] text-[var(--color-secondary)]">{sample.note}</p>
        ) : null}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex min-w-0 flex-col gap-1.5 text-[13px] text-[var(--color-secondary)]">
          <span className="font-medium text-[var(--color-foreground)]">The schema (the shape you want)</span>
          <textarea
            className={area}
            value={schemaText}
            spellCheck={false}
            onChange={(e) => setSchemaText(e.target.value)}
          />
        </label>
        <label className="flex min-w-0 flex-col gap-1.5 text-[13px] text-[var(--color-secondary)]">
          <span className="font-medium text-[var(--color-foreground)]">The model&apos;s reply (edit it)</span>
          <textarea
            className={area}
            value={outputText}
            spellCheck={false}
            onChange={(e) => {
              setOutputText(e.target.value);
              setSampleId("");
            }}
          />
        </label>
      </div>

      <div aria-live="polite" className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-3 text-[13.5px]">
        {result.kind === "valid" ? (
          <p className="flex items-center gap-2 font-medium text-emerald-600 dark:text-emerald-400">
            <Check size={16} /> Valid. Your code can use this reply safely.
          </p>
        ) : null}
        {result.kind === "schema-error" ? (
          <p className="flex items-start gap-2 text-amber-600 dark:text-amber-400">
            <TriangleAlert size={16} className="mt-0.5 shrink-0" /> The schema itself is not valid JSON: {result.message}
          </p>
        ) : null}
        {result.kind === "parse-error" ? (
          <div className="flex flex-col gap-1">
            <p className="flex items-center gap-2 font-medium text-rose-600 dark:text-rose-400">
              <X size={16} /> Can&apos;t read this as JSON.
            </p>
            <p className="text-[12.5px] text-[var(--color-secondary)]">
              Parser says: {result.message}. Structured output features stop this from happening,
              because the model can only produce text that fits the schema.
            </p>
          </div>
        ) : null}
        {result.kind === "invalid" ? (
          <div className="flex flex-col gap-2">
            <p className="flex items-center gap-2 font-medium text-rose-600 dark:text-rose-400">
              <X size={16} /> {result.errors.length} problem{result.errors.length === 1 ? "" : "s"} found
            </p>
            <ul className="flex flex-col gap-1 text-[12.5px] text-[var(--color-secondary)]">
              {result.errors.map((error) => (
                <li key={`${error.path}-${error.message}`}>
                  <code className="font-mono text-[var(--color-foreground)]">{error.path}</code> {error.message}
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
      <p className="text-[12px] leading-relaxed text-[var(--color-muted)]">
        This checker is small and runs only in your browser. It covers common schema
        rules like type, required, enum and additionalProperties. Real apps should use a
        full JSON Schema library.
      </p>
    </div>
  );
}
