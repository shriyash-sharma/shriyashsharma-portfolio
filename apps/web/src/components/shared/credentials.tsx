import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, BadgeCheck } from "lucide-react";

import {
  certifiedSkillProof,
  credentialMonth,
  credentials,
} from "@/lib/constants/credentials";
import { cn } from "@/lib/utils/cn";

/**
 * Compact badge row for the home hero: three badges and a one-line label,
 * linking to the full certifications section on /about.
 */
export function CredentialBadgeRow({ className }: { className?: string }) {
  return (
    <Link
      href="/about#certifications"
      aria-label="Certifications: Anthropic Claude Certified Developer – Professional, Claude Certified Architect – Foundations, and Google Cloud Generative AI Leader"
      className={cn(
        "group inline-flex w-fit items-center gap-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] py-2 pl-2 pr-4 transition-colors hover:border-[var(--color-border-strong)]",
        className
      )}
    >
      <span className="flex items-center -space-x-1.5">
        {credentials.map((item) => (
          <Image
            key={item.slug}
            src={item.image}
            alt={`${item.name} badge`}
            width={40}
            height={40}
            className="size-10 object-contain drop-shadow-sm"
          />
        ))}
      </span>
      <span className="flex flex-col">
        <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[var(--color-foreground)]">
          <BadgeCheck size={13} className="text-emerald-500" aria-hidden />
          Claude Certified Developer &amp; Architect
        </span>
        <span className="text-[11.5px] text-[var(--color-muted)]">
          Anthropic · Google Cloud Generative AI Leader
        </span>
      </span>
    </Link>
  );
}

/** Full certifications section with verify links and skills mapped to proof on this site. */
export function CertificationsSection() {
  return (
    <section
      id="certifications"
      aria-labelledby="certifications-heading"
      className="scroll-mt-24 rounded-[28px] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-muted-2)]">
        Certifications
      </p>
      <h2
        id="certifications-heading"
        className="mt-4 text-[22px] font-medium tracking-[-0.03em] text-[var(--color-foreground)]"
      >
        Certified by Anthropic and Google Cloud
      </h2>
      <p className="mt-2 max-w-3xl text-[15px] leading-8 text-[var(--color-secondary)]">
        Each one is issued through Credly, and you can verify it there.
      </p>

      <ul className="mt-6 grid gap-4 lg:grid-cols-3">
        {credentials.map((item) => (
          <li
            key={item.slug}
            className="flex flex-col gap-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-background)] p-5"
          >
            <div className="flex items-start gap-4">
              <Image
                src={item.image}
                alt={`${item.name} badge`}
                width={72}
                height={72}
                className="size-[72px] shrink-0 object-contain"
              />
              <div className="flex flex-col gap-1">
                <h3 className="text-[16px] font-semibold leading-snug text-[var(--color-foreground)]">
                  {item.name}
                </h3>
                <p className="text-[13px] text-[var(--color-secondary)]">
                  {item.issuer} · {item.level}
                </p>
                <p className="text-[12px] text-[var(--color-muted)]">
                  Issued {credentialMonth(item.issued)} · Valid until {credentialMonth(item.expires)}
                </p>
              </div>
            </div>
            <p className="text-[13.5px] leading-relaxed text-[var(--color-secondary)]">{item.description}</p>
            <ul className="flex flex-wrap gap-1.5" aria-label={`${item.shortName} skills`}>
              {item.skills.map((skill) => (
                <li
                  key={skill}
                  className="rounded-full bg-[var(--color-surface-2)] px-2.5 py-1 text-[11.5px] text-[var(--color-secondary)]"
                >
                  {skill}
                </li>
              ))}
            </ul>
            <a
              href={item.verifyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-auto inline-flex w-fit items-center gap-1 text-[13px] font-medium text-[var(--color-foreground)] underline-offset-4 hover:underline"
            >
              Verify on Credly
              <ArrowUpRight size={14} />
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-8 border-t border-[var(--color-border)] pt-6">
        <h3 className="text-[18px] font-medium tracking-[-0.02em] text-[var(--color-foreground)]">
          Certified skills, shown on this site
        </h3>
        <p className="mt-2 max-w-3xl text-[14px] leading-7 text-[var(--color-secondary)]">
          A certificate says what I know. These pages show it working.
        </p>
        <dl className="mt-5 divide-y divide-[var(--color-border)] rounded-2xl border border-[var(--color-border)]">
          {certifiedSkillProof.map((row) => (
            <div
              key={row.skill}
              className="grid gap-2 px-4 py-3.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)] sm:items-center sm:gap-6"
            >
              <dt className="flex flex-col">
                <span className="text-[14px] font-medium text-[var(--color-foreground)]">{row.skill}</span>
                <span className="text-[11.5px] text-[var(--color-muted)]">{row.credential}</span>
              </dt>
              <dd className="flex flex-wrap gap-x-4 gap-y-1.5">
                {row.proof.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="inline-flex items-center gap-1 text-[13.5px] text-[var(--color-secondary)] underline decoration-[var(--color-border-strong)] underline-offset-4 hover:text-[var(--color-foreground)] hover:decoration-[var(--color-foreground)]"
                  >
                    {link.label}
                  </Link>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
