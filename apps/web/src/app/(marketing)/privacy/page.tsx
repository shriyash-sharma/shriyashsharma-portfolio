import type { Metadata } from "next";

import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { siteConfig } from "@/lib/constants/site";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  path: "/privacy",
  title: "Privacy",
  description:
    "How shriyashsharma.com handles contact messages, analytics, and approximate visitor signals.",
});

export default function PrivacyPage() {
  return (
    <PageShell>
      <Section>
        <header className="max-w-3xl py-4 sm:py-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--color-muted)]">
            Legal
          </p>
          <h1 className="mt-3 text-[36px] font-semibold tracking-[-0.05em] text-[var(--color-foreground)] sm:text-[46px]">
            Privacy
          </h1>
          <p className="mt-4 text-[15px] leading-8 text-[var(--color-secondary)]">
            This page explains what shriyashsharma.com may collect when you browse or contact
            me. It is written for clarity, not as a substitute for formal legal advice.
          </p>
        </header>

        <div className="mt-8 grid max-w-3xl gap-8 text-[14px] leading-7 text-[var(--color-secondary)]">
          <section className="grid gap-2">
            <h2 className="text-[18px] font-semibold text-[var(--color-foreground)]">
              Contact
            </h2>
            <p>
              If you use the contact form or email{" "}
              <span className="text-[var(--color-foreground)]">{siteConfig.author.email}</span>,
              I receive the details you send (name, email, message) so I can reply.
            </p>
          </section>

          <section className="grid gap-2">
            <h2 className="text-[18px] font-semibold text-[var(--color-foreground)]">
              Website analytics
            </h2>
            <p>
              If Google Analytics is enabled on this site, it may collect approximate usage
              metrics such as pages viewed and device/browser type according to Google&apos;s
              terms.
            </p>
          </section>

          <section className="grid gap-2">
            <h2 className="text-[18px] font-semibold text-[var(--color-foreground)]">
              Visitor presence (first-party)
            </h2>
            <p>
              If you stay on a public page briefly (about three seconds), the site may store
              your IP address, an approximate city/region estimated from that IP, the page
              path, referrer or UTM landing source, browser navigation type,
              device/OS/browser inferred from the user-agent, and an approximate visible
              time on the site (updated while the tab is open). This is for lead and abuse
              analysis on my dashboard. It is not precise GPS location. Brief bounce visits
              and known crawlers are not stored.
            </p>
          </section>

          <section className="grid gap-2">
            <h2 className="text-[18px] font-semibold text-[var(--color-foreground)]">
              AI assistant / AI Lab
            </h2>
            <p>
              Queries you send to the on-site assistant or AI Lab tools are processed to
              return answers. Do not submit secrets or sensitive personal data in those
              prompts.
            </p>
          </section>

          <section className="grid gap-2">
            <h2 className="text-[18px] font-semibold text-[var(--color-foreground)]">
              Contact for privacy requests
            </h2>
            <p>
              Email {siteConfig.author.email} if you want a copy deleted or have a question
              about this page.
            </p>
          </section>
        </div>
      </Section>
    </PageShell>
  );
}
