"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { CheckCircle2, CircleDashed, RotateCcw, ShieldCheck } from "lucide-react";

import { matchResumeToJd, scoreBand, type KeywordHit } from "@/lib/tools/keyword-match";
import { cn } from "@/lib/utils/cn";

import { trackToolAction, useTrackFirstUse } from "../hooks/use-tool-state";
import { CopyButton } from "./copy-button";
import { FIELD_CLASS, Field, Panel } from "./tool-ui";

const TOOL = "resume-jd-matcher";
const MAX_CHARS = 30_000;

const SAMPLE_JD = `Senior Frontend Engineer (React)

We are looking for a Senior Frontend Engineer to build our customer dashboard.

Requirements:
- 5+ years of experience with JavaScript and TypeScript
- Strong experience with React and Next.js
- Experience with REST APIs and GraphQL
- Familiarity with CI/CD, Docker and AWS
- Unit testing with Jest or Playwright
- Good communication and stakeholder management

Nice to have: Node.js, design systems in Figma, experience with machine learning products.
You will work with React and TypeScript every day.`;

const SAMPLE_RESUME = `Priya Sharma — Frontend Developer

Experience
Frontend Developer, Acme Retail (2021–present)
- Built a ReactJS and TS admin dashboard used by 300 store managers
- Moved the marketing site to Next.js, cutting load time by 40%
- Wrote REST APIs in NodeJS for the reporting service
- Set up CI-CD pipelines in GitHub Actions; unit testing with Jest

Software Engineer, Brightlabs (2019–2021)
- JavaScript, HTML, CSS, jQuery
- Worked with product and design teams in Figma

Skills: React, TypeScript, JavaScript, Next.js, Node.js, Jest, Git`;

function scoreColor(score: number): string {
  if (score >= 75) return "#10b981";
  if (score >= 50) return "#f59e0b";
  return "#f43f5e";
}

function KeywordChip({ hit, found }: { hit: KeywordHit; found: boolean }) {
  return (
    <li
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12.5px]",
        found
          ? "border-emerald-500/30 bg-emerald-500/10 text-[var(--color-foreground)]"
          : "border-amber-500/40 bg-amber-500/10 text-[var(--color-foreground)]"
      )}
    >
      {hit.term}
      {hit.jdCount > 1 ? (
        <span className="text-[11px] tabular-nums text-[var(--color-muted)]" title="Mentions in the job description">
          ×{hit.jdCount}
        </span>
      ) : null}
    </li>
  );
}

export function ResumeJdMatcher() {
  const [jd, setJd] = useState("");
  const [resume, setResume] = useState("");
  const markUsed = useTrackFirstUse(TOOL);

  // Keep typing smooth on long pastes: scoring runs on the deferred values.
  const deferredJd = useDeferredValue(jd);
  const deferredResume = useDeferredValue(resume);
  const ready = deferredJd.trim().length > 0 && deferredResume.trim().length > 0;

  const result = useMemo(
    () => (ready ? matchResumeToJd(deferredResume, deferredJd) : null),
    [ready, deferredJd, deferredResume]
  );
  const band = result ? scoreBand(result.score) : null;
  const noKeywords = result !== null && result.matched.length + result.missing.length === 0;

  function loadSample() {
    setJd(SAMPLE_JD);
    setResume(SAMPLE_RESUME);
    markUsed("sample");
    trackToolAction(TOOL, "sample");
  }

  return (
    <div className="flex flex-col gap-5">
      <Panel>
        <div className="grid gap-5 lg:grid-cols-2">
          <Field
            label="Job description"
            htmlFor="jd-text"
            hint={`${jd.length.toLocaleString("en-IN")} / ${MAX_CHARS.toLocaleString("en-IN")} characters`}
          >
            <textarea
              id="jd-text"
              value={jd}
              maxLength={MAX_CHARS}
              onChange={(event) => {
                setJd(event.target.value);
                markUsed("paste");
              }}
              placeholder="Paste the full job description here"
              rows={12}
              className={cn(FIELD_CLASS, "min-h-[240px] resize-y leading-relaxed")}
            />
          </Field>
          <Field
            label="Resume"
            htmlFor="resume-text"
            hint={`${resume.length.toLocaleString("en-IN")} / ${MAX_CHARS.toLocaleString("en-IN")} characters`}
          >
            <textarea
              id="resume-text"
              value={resume}
              maxLength={MAX_CHARS}
              onChange={(event) => {
                setResume(event.target.value);
                markUsed("paste");
              }}
              placeholder="Paste the resume text here (copy it from the PDF or Word file)"
              rows={12}
              className={cn(FIELD_CLASS, "min-h-[240px] resize-y leading-relaxed")}
            />
          </Field>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-1.5 text-[12.5px] text-[var(--color-muted)]">
            <ShieldCheck size={14} />
            Checked in your browser. Nothing is uploaded or saved.
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={loadSample}
              className="rounded-full border border-[var(--color-border)] px-3 py-1 text-[12.5px] text-[var(--color-secondary)] transition-colors hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]"
            >
              Try an example
            </button>
            <button
              type="button"
              onClick={() => {
                setJd("");
                setResume("");
              }}
              className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12.5px] text-[var(--color-muted)] transition-colors hover:text-[var(--color-foreground)]"
            >
              <RotateCcw size={12} />
              Clear
            </button>
          </div>
        </div>
      </Panel>

      <Panel>
        {!result ? (
          <p className="text-[14px] text-[var(--color-muted)]">
            Paste both a job description and a resume to see the match score, or try the example.
          </p>
        ) : noKeywords ? (
          <p className="text-[14px] text-[var(--color-muted)]">
            The job description is too short to pick out keywords. Paste the full description, including the requirements.
          </p>
        ) : (
          <div className="flex flex-col gap-6" aria-live="polite">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-6">
              <div
                className="relative grid size-28 shrink-0 place-items-center rounded-full"
                style={{
                  background: `conic-gradient(${scoreColor(result.score)} ${result.score * 3.6}deg, var(--color-surface-3) 0deg)`,
                }}
                role="img"
                aria-label={`Match score ${result.score} out of 100`}
              >
                <div className="grid size-[92px] place-items-center rounded-full bg-[var(--color-surface)]">
                  <span className="text-[30px] font-bold tabular-nums text-[var(--color-foreground)]">
                    {result.score}
                    <span className="text-[14px] font-medium text-[var(--color-muted)]">%</span>
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-1.5">
                <h2 className="text-[18px] font-semibold" style={{ color: scoreColor(result.score) }}>
                  {band?.label}
                </h2>
                <p className="max-w-xl text-[13.5px] leading-relaxed text-[var(--color-secondary)]">{band?.advice}</p>
                <p className="text-[12px] text-[var(--color-muted)]">
                  {result.matched.length} of {result.matched.length + result.missing.length} keywords found ·{" "}
                  {result.jdWords.toLocaleString("en-IN")} words in the job description ·{" "}
                  {result.resumeWords.toLocaleString("en-IN")} in the resume
                </p>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <section className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-[var(--color-foreground)]">
                    <CircleDashed size={16} className="text-amber-500" />
                    Missing ({result.missing.length})
                  </h3>
                  {result.missing.length > 0 ? (
                    <CopyButton
                      text={result.missing.map((hit) => hit.term).join(", ")}
                      label="Copy list"
                      onCopied={() => trackToolAction(TOOL, "copy_missing")}
                    />
                  ) : null}
                </div>
                {result.missing.length > 0 ? (
                  <ul className="flex flex-wrap gap-1.5">
                    {result.missing.map((hit) => (
                      <KeywordChip key={hit.term} hit={hit} found={false} />
                    ))}
                  </ul>
                ) : (
                  <p className="text-[13px] text-[var(--color-muted)]">Nothing missing. Every keyword is covered.</p>
                )}
                <p className="text-[12px] text-[var(--color-muted)]">
                  Most important first. ×2 means the job description mentions it twice.
                </p>
              </section>
              <section className="flex flex-col gap-3">
                <h3 className="inline-flex items-center gap-2 text-[14.5px] font-semibold text-[var(--color-foreground)]">
                  <CheckCircle2 size={16} className="text-emerald-500" />
                  Found in the resume ({result.matched.length})
                </h3>
                {result.matched.length > 0 ? (
                  <ul className="flex flex-wrap gap-1.5">
                    {result.matched.map((hit) => (
                      <KeywordChip key={hit.term} hit={hit} found />
                    ))}
                  </ul>
                ) : (
                  <p className="text-[13px] text-[var(--color-muted)]">None of the job&apos;s keywords appear yet.</p>
                )}
              </section>
            </div>
          </div>
        )}
      </Panel>
    </div>
  );
}
