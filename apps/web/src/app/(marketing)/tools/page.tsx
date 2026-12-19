import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, ShieldCheck } from "lucide-react";

import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { BuiltByBanner, ToolsHireCta } from "@/features/tools";
import { recruiterTools, TOOLS_HUB_PATH } from "@/lib/tools/registry";
import { breadcrumbJsonLd, faqPageJsonLd, itemListJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata("tools", {
  title: "Free Recruiter & HR Tools | Boolean Search, Resume Matcher, Notice Period",
});

const HUB_FAQ = [
  {
    question: "Are these recruiter tools really free?",
    answer:
      "Yes. Every tool is free, has no sign-up and no usage limit. They are built and maintained by Shriyash Sharma, an AI Engineer, as useful open tools for recruiters, HR teams and job seekers.",
  },
  {
    question: "Is candidate data safe?",
    answer:
      "The tools run in your browser. Resumes, job descriptions and dates you enter are not sent to any server. The Boolean builder and the notice period calculator remember your last inputs in your own browser only.",
  },
  {
    question: "Who built these tools?",
    answer:
      "Shriyash Sharma, an AI Engineer with 8+ years building production web products and AI systems. He is open to full-time AI Engineer and senior full-stack roles, remote or in Pune. Use the contact page to get in touch.",
  },
];

const SECTION_HEADING =
  "text-[22px] !font-bold tracking-[-0.02em] text-[var(--color-foreground)] sm:text-[26px]";

export default function ToolsHubPage() {
  return (
    <>
      <JsonLdScript
        data={[
          itemListJsonLd({
            name: "Free recruiter and HR tools",
            path: TOOLS_HUB_PATH,
            items: recruiterTools.map((tool) => ({ name: tool.title, path: tool.href })),
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Recruiter tools", path: TOOLS_HUB_PATH },
          ]),
          faqPageJsonLd(HUB_FAQ),
        ]}
      />
      <PageShell>
        <Section>
          <div className="flex flex-col gap-14 pb-8">
            <header className="flex flex-col gap-6">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--color-border-strong)] bg-[var(--color-surface)] px-3 py-1 text-[12.5px] font-semibold text-[var(--color-foreground)]">
                <BriefcaseBusiness size={14} />
                Recruiter tools
              </span>
              <h1 className="max-w-3xl text-[36px] !font-bold leading-[1.08] text-[var(--color-foreground)] sm:text-[52px]">
                Free tools for recruiters and HR teams
              </h1>
              <p className="max-w-2xl text-[16px] leading-relaxed text-[var(--color-secondary)]">
                Small, fast tools for the jobs recruiters do every day: writing Boolean searches,
                checking a resume against a job description, and working out a candidate&apos;s
                last working day. Free, no sign-up, and everything runs in your browser.
              </p>
              <p className="inline-flex items-center gap-2 text-[13px] text-[var(--color-muted)]">
                <ShieldCheck size={15} />
                No candidate data leaves your device.
              </p>
            </header>

            <BuiltByBanner tool="hub" />

            <section aria-labelledby="tools-list" className="flex flex-col gap-6">
              <h2 id="tools-list" className={SECTION_HEADING}>
                Pick a tool
              </h2>
              <ul className="grid gap-4 md:grid-cols-3">
                {recruiterTools.map((tool) => {
                  const Icon = tool.icon;
                  return (
                    <li key={tool.slug}>
                      <Link
                        href={tool.href}
                        className="group flex h-full flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-2)] sm:p-6"
                      >
                        <span
                          className="grid size-10 place-items-center rounded-xl"
                          style={{ backgroundColor: `color-mix(in srgb, ${tool.accent} 16%, transparent)` }}
                        >
                          <Icon size={20} style={{ color: tool.accent }} aria-hidden />
                        </span>
                        <div className="flex flex-col gap-2">
                          <h3 className="text-[17px] font-bold tracking-[-0.01em] text-[var(--color-foreground)]">
                            {tool.title}
                          </h3>
                          <p className="text-[13.5px] leading-relaxed text-[var(--color-secondary)]">
                            {tool.description}
                          </p>
                        </div>
                        <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                          <span className="rounded-full bg-[var(--color-surface-2)] px-2.5 py-1 text-[11.5px] text-[var(--color-muted)]">
                            {tool.audience}
                          </span>
                          <span className="inline-flex items-center gap-1 text-[13px] font-semibold text-[var(--color-foreground)]">
                            Open
                            <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                          </span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section aria-labelledby="tools-why" className="flex max-w-3xl flex-col gap-4">
              <h2 id="tools-why" className={SECTION_HEADING}>
                Why these tools
              </h2>
              <div className="flex flex-col gap-3 text-[14.5px] leading-relaxed text-[var(--color-secondary)]">
                <p>
                  Sourcing, screening and offer planning are full of small, repetitive steps that
                  are easy to get slightly wrong: a missing bracket in a Boolean search, a skill a
                  resume describes in other words, or a last working day that is off by one. Each
                  tool here does one of those steps well, in seconds.
                </p>
                <p>
                  They are built to be private by default. Resumes and job descriptions are
                  personal data, so the matching runs on your own device and nothing is uploaded.
                  There are no accounts, no tracking of what you type, and no limits.
                </p>
              </div>
            </section>

            <section aria-labelledby="tools-faq" className="flex max-w-3xl flex-col gap-5">
              <h2 id="tools-faq" className={SECTION_HEADING}>
                Questions
              </h2>
              <dl className="flex flex-col gap-5">
                {HUB_FAQ.map((item) => (
                  <div key={item.question} className="flex flex-col gap-1.5">
                    <dt className="text-[15px] font-medium text-[var(--color-foreground)]">{item.question}</dt>
                    <dd className="text-[14px] leading-relaxed text-[var(--color-secondary)]">{item.answer}</dd>
                  </div>
                ))}
              </dl>
            </section>

            <ToolsHireCta tool="hub" />
          </div>
        </Section>
      </PageShell>
    </>
  );
}
