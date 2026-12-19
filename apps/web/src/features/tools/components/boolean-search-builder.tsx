"use client";

import { useMemo } from "react";
import { AlertTriangle, ExternalLink, RotateCcw } from "lucide-react";

import {
  PLATFORM_LABELS,
  buildBooleanSearch,
  fromSearchParams,
  parseTerms,
  toSearchParams,
  type BooleanPlatform,
} from "@/lib/tools/boolean-search";
import { cn } from "@/lib/utils/cn";

import { usePersistentState, trackToolAction, useTrackFirstUse } from "../hooks/use-tool-state";
import { CopyButton, TOOL_BUTTON_BASE, TOOL_BUTTON_SECONDARY } from "./copy-button";
import { FIELD_CLASS, Field, Panel, SegmentedControl } from "./tool-ui";

const TOOL = "boolean-search-builder";

type FormState = {
  titles: string;
  mustHave: string;
  niceToHave: string;
  locations: string;
  exclude: string;
  platform: BooleanPlatform;
};

const EMPTY: FormState = {
  titles: "",
  mustHave: "",
  niceToHave: "",
  locations: "",
  exclude: "",
  platform: "linkedin",
};

const PRESETS: Array<{ label: string; state: FormState }> = [
  {
    label: "Frontend engineer, Pune",
    state: {
      titles: "Frontend Engineer, Front End Developer, UI Engineer",
      mustHave: "React, TypeScript",
      niceToHave: "Next.js, Redux",
      locations: "Pune",
      exclude: "intern, fresher",
      platform: "linkedin",
    },
  },
  {
    label: "Talent acquisition lead",
    state: {
      titles: "Talent Acquisition Lead, Recruitment Manager, TA Manager",
      mustHave: "",
      niceToHave: "tech hiring, campus hiring, lateral hiring",
      locations: "Bengaluru, Bangalore, Mumbai",
      exclude: "intern",
      platform: "google-linkedin",
    },
  },
  {
    label: "Python developer on GitHub",
    state: {
      titles: "",
      mustHave: "Python",
      niceToHave: "Django, FastAPI, Flask",
      locations: "India",
      exclude: "",
      platform: "google-github",
    },
  },
];

const PLATFORM_OPTIONS = (Object.keys(PLATFORM_LABELS) as BooleanPlatform[]).map((value) => ({
  value,
  label: PLATFORM_LABELS[value],
}));

function loadFromUrl(): FormState | null {
  const parsed = fromSearchParams(new URLSearchParams(window.location.search));
  if (!parsed) return null;
  return {
    titles: parsed.titles.join(", "),
    mustHave: parsed.mustHave.join(", "),
    niceToHave: parsed.niceToHave.join(", "),
    locations: parsed.locations.join(", "),
    exclude: parsed.exclude.join(", "),
    platform: parsed.platform,
  };
}

const FIELDS: Array<{ key: Exclude<keyof FormState, "platform">; label: string; placeholder: string; hint: string }> = [
  {
    key: "titles",
    label: "Job titles",
    placeholder: "Software Engineer, Developer, SDE",
    hint: "Any of these may match (OR). Add the other names people use for the role.",
  },
  {
    key: "mustHave",
    label: "Must-have skills",
    placeholder: "React, TypeScript",
    hint: "Every one must appear (AND). Keep this to three or four.",
  },
  {
    key: "niceToHave",
    label: "Nice-to-have skills",
    placeholder: "AWS, GCP, Azure",
    hint: "At least one should appear (OR).",
  },
  {
    key: "locations",
    label: "Locations",
    placeholder: "Pune, Bengaluru, Bangalore",
    hint: "Any of these (OR). Include other spellings of the same city.",
  },
  {
    key: "exclude",
    label: "Leave out",
    placeholder: "intern, fresher, recruiter",
    hint: "Profiles with these words are removed (NOT).",
  },
];

export function BooleanSearchBuilder() {
  const [form, setForm] = usePersistentState<FormState>(`tools:${TOOL}:v1`, EMPTY, loadFromUrl);
  const markUsed = useTrackFirstUse(TOOL);

  const result = useMemo(
    () =>
      buildBooleanSearch({
        titles: parseTerms(form.titles),
        mustHave: parseTerms(form.mustHave),
        niceToHave: parseTerms(form.niceToHave),
        locations: parseTerms(form.locations),
        exclude: parseTerms(form.exclude),
        platform: form.platform,
      }),
    [form]
  );

  const shareUrl = useMemo(() => {
    if (!result.query || typeof window === "undefined") return "";
    const params = toSearchParams({
      titles: parseTerms(form.titles),
      mustHave: parseTerms(form.mustHave),
      niceToHave: parseTerms(form.niceToHave),
      locations: parseTerms(form.locations),
      exclude: parseTerms(form.exclude),
      platform: form.platform,
    });
    return `${window.location.origin}${window.location.pathname}?${params.toString()}`;
  }, [form, result.query]);

  function update(patch: Partial<FormState>, action = "edit") {
    setForm((prev) => ({ ...prev, ...patch }));
    markUsed(action);
  }

  const isGoogle = form.platform.startsWith("google");
  const openLabel = isGoogle ? "Search on Google" : "Search on LinkedIn";

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_1fr]">
      <Panel>
        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[var(--color-foreground)]">Search on</span>
          <SegmentedControl
            label="Search on"
            value={form.platform}
            options={PLATFORM_OPTIONS}
            onChange={(platform) => update({ platform }, "platform")}
          />
        </div>

        {FIELDS.map((field) => (
          <Field key={field.key} label={field.label} hint={field.hint} htmlFor={`bool-${field.key}`}>
            <input
              id={`bool-${field.key}`}
              type="text"
              value={form[field.key]}
              placeholder={field.placeholder}
              onChange={(event) => update({ [field.key]: event.target.value })}
              className={FIELD_CLASS}
              autoComplete="off"
              spellCheck={false}
            />
          </Field>
        ))}

        <div className="flex flex-col gap-2 border-t border-[var(--color-border)] pt-4">
          <span className="text-[12px] text-[var(--color-muted)]">Try an example</span>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => update(preset.state, "preset")}
                className="rounded-full border border-[var(--color-border)] px-3 py-1 text-[12.5px] text-[var(--color-secondary)] transition-colors hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]"
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setForm({ ...EMPTY, platform: form.platform })}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12.5px] text-[var(--color-muted)] transition-colors hover:text-[var(--color-foreground)]"
            >
              <RotateCcw size={12} />
              Clear
            </button>
          </div>
        </div>
      </Panel>

      <div className="flex flex-col gap-5 lg:sticky lg:top-24 lg:self-start">
        <Panel>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[15px] font-semibold text-[var(--color-foreground)]">Your search string</h2>
            {isGoogle && result.query ? (
              <span
                className={cn(
                  "text-[12px] tabular-nums",
                  result.termCount > 32 ? "text-amber-500" : "text-[var(--color-muted)]"
                )}
              >
                {result.termCount} / 32 words
              </span>
            ) : null}
          </div>
          <output
            aria-live="polite"
            className="min-h-[120px] whitespace-pre-wrap break-words rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-3.5 font-mono text-[13.5px] leading-relaxed text-[var(--color-foreground)]"
          >
            {result.query || (
              <span className="text-[var(--color-muted)]">
                Add a job title or a skill, or pick an example, to build a search.
              </span>
            )}
          </output>

          {result.warnings.length > 0 && result.query ? (
            <ul className="flex flex-col gap-1.5">
              {result.warnings.map((warning) => (
                <li key={warning} className="flex gap-2 text-[12.5px] leading-relaxed text-amber-500">
                  <AlertTriangle size={14} className="mt-0.5 shrink-0" />
                  {warning}
                </li>
              ))}
            </ul>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <CopyButton
              text={result.query}
              label="Copy string"
              variant="primary"
              onCopied={() => trackToolAction(TOOL, "copy", { platform: form.platform })}
            />
            {result.searchUrl ? (
              <a
                href={result.searchUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackToolAction(TOOL, "open", { platform: form.platform })}
                className={cn(TOOL_BUTTON_BASE, TOOL_BUTTON_SECONDARY)}
              >
                <ExternalLink size={14} />
                {openLabel}
              </a>
            ) : null}
            <CopyButton
              text={shareUrl}
              label="Copy share link"
              copiedLabel="Link copied"
              onCopied={() => trackToolAction(TOOL, "share")}
            />
          </div>
          {form.platform === "job-board" ? (
            <p className="text-[12.5px] text-[var(--color-muted)]">
              Paste this into the keyword box on Naukri, Indeed or your ATS. Most accept AND, OR and NOT in capitals.
            </p>
          ) : null}
        </Panel>

        <Panel className="gap-3">
          <h2 className="text-[14px] font-semibold text-[var(--color-foreground)]">How it reads</h2>
          <ul className="flex flex-col gap-2 text-[13px] leading-relaxed text-[var(--color-secondary)]">
            <li>
              <code className="font-mono text-[var(--color-foreground)]">( A OR B )</code> any one of these
            </li>
            <li>
              <code className="font-mono text-[var(--color-foreground)]">{isGoogle ? "A B" : "A AND B"}</code> both must appear
            </li>
            <li>
              <code className="font-mono text-[var(--color-foreground)]">{isGoogle ? "-A" : "NOT A"}</code> leave these out
            </li>
            <li>
              <code className="font-mono text-[var(--color-foreground)]">&quot;Software Engineer&quot;</code> exact phrase
            </li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}
