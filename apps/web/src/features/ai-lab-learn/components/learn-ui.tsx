import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Section } from "@/components/layout/section";

/** Shared building blocks for the static learning pages under /ai-lab. */

export function LearnHeader({
  icon: Icon,
  badge,
  title,
  intro,
  backHref = "/ai-lab",
  backLabel = "Back to AI Lab",
}: {
  icon: LucideIcon;
  badge: string;
  title: string;
  intro: React.ReactNode;
  backHref?: string;
  backLabel?: string;
}) {
  return (
    <header className="flex flex-col gap-4">
      <Link
        href={backHref}
        className="inline-flex w-fit items-center gap-1.5 text-[12.5px] text-[var(--color-muted)] transition-colors hover:text-[var(--color-foreground)]"
      >
        <ArrowLeft size={14} />
        {backLabel}
      </Link>
      <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-muted)]">
        <Icon size={13} />
        {badge}
      </span>
      <h1 className="max-w-3xl text-[28px] font-medium leading-[1.12] tracking-[-0.02em] text-[var(--color-foreground)] sm:text-[36px]">
        {title}
      </h1>
      <div className="max-w-3xl text-[14.5px] leading-relaxed text-[var(--color-secondary)] sm:text-[15.5px]">
        {intro}
      </div>
    </header>
  );
}

/** Narrow reading column for explainer text. */
export function Prose({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto flex w-full max-w-3xl flex-col gap-10">{children}</div>;
}

export function Topic({
  title,
  id,
  children,
}: {
  title: string;
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <section id={id} className="flex scroll-mt-24 flex-col gap-3">
      <h2 className="text-[19px] font-medium tracking-[-0.01em] text-[var(--color-foreground)] sm:text-[21px]">
        {title}
      </h2>
      <div className="flex flex-col gap-3 text-[14.5px] leading-relaxed text-[var(--color-secondary)]">
        {children}
      </div>
    </section>
  );
}

/** A highlighted note, e.g. "In one line" or "Good to know". */
export function Callout({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <aside className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
      <p className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-muted)]">
        {title}
      </p>
      <div className="mt-2 flex flex-col gap-2 text-[14.5px] leading-relaxed text-[var(--color-foreground)]">
        {children}
      </div>
    </aside>
  );
}

export function CodeBlock({ label, code }: { label?: string; code: string }) {
  return (
    <figure className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
      {label ? (
        <figcaption className="border-b border-[var(--color-border)] px-4 py-2 font-mono text-[11.5px] text-[var(--color-muted)]">
          {label}
        </figcaption>
      ) : null}
      <pre className="overflow-x-auto px-4 py-3 font-mono text-[12.5px] leading-relaxed text-[var(--color-foreground)]">
        <code>{code}</code>
      </pre>
    </figure>
  );
}

/** "Try it" link to an interactive AI Lab tool. */
export function TryTool({
  href,
  label,
  text,
}: {
  href: string;
  label: string;
  text: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center justify-between gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 transition-colors hover:border-[var(--color-border-strong)]"
    >
      <span className="flex flex-col gap-1">
        <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-muted)]">
          Try it
        </span>
        <span className="text-[14.5px] font-medium text-[var(--color-foreground)]">
          {label}
        </span>
        <span className="text-[13px] leading-relaxed text-[var(--color-secondary)]">
          {text}
        </span>
      </span>
      <ArrowRight
        size={18}
        className="shrink-0 text-[var(--color-muted)] transition-transform group-hover:translate-x-0.5"
      />
    </Link>
  );
}

export function FaqList({
  items,
}: {
  items: ReadonlyArray<{ question: string; answer: string }>;
}) {
  return (
    <section className="flex flex-col gap-5" aria-label="Common questions">
      <h2 className="text-[19px] font-medium tracking-[-0.01em] text-[var(--color-foreground)] sm:text-[21px]">
        Common questions
      </h2>
      <dl className="flex flex-col gap-5">
        {items.map((item) => (
          <div key={item.question} className="flex flex-col gap-1.5">
            <dt className="text-[14.5px] font-medium text-[var(--color-foreground)]">
              {item.question}
            </dt>
            <dd className="text-[14px] leading-relaxed text-[var(--color-secondary)]">
              {item.answer}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function RelatedLinks({
  title = "Keep learning",
  items,
}: {
  title?: string;
  items: ReadonlyArray<{ href: string; title: string; description: string }>;
}) {
  return (
    <section className="flex flex-col gap-3" aria-label={title}>
      <h2 className="text-[19px] font-medium tracking-[-0.01em] text-[var(--color-foreground)] sm:text-[21px]">
        {title}
      </h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 transition-colors hover:border-[var(--color-border-strong)]"
          >
            <span className="block text-[14px] font-medium text-[var(--color-foreground)]">
              {item.title}
            </span>
            <span className="mt-1 block text-[13px] leading-relaxed text-[var(--color-secondary)]">
              {item.description}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/** Standard page frame: header block, then the reading column. */
export function LearnPageBody({
  header,
  children,
}: {
  header: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Section>
      <div className="flex flex-col gap-10">
        {header}
        <Prose>{children}</Prose>
      </div>
    </Section>
  );
}

/** Inline link styled for body text. */
export function TextLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="font-medium text-[var(--color-foreground)] underline decoration-[var(--color-border-strong)] underline-offset-4 hover:decoration-[var(--color-foreground)]"
    >
      {children}
    </Link>
  );
}
