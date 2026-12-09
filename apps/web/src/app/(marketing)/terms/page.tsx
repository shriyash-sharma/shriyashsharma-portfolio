import type { Metadata } from "next";

import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { siteConfig } from "@/lib/constants/site";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  path: "/terms",
  title: "Terms",
  description: "Terms of use for shriyashsharma.com.",
});

export default function TermsPage() {
  return (
    <PageShell>
      <Section>
        <header className="max-w-3xl py-4 sm:py-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--color-muted)]">
            Legal
          </p>
          <h1 className="mt-3 text-[36px] font-semibold tracking-[-0.05em] text-[var(--color-foreground)] sm:text-[46px]">
            Terms
          </h1>
          <p className="mt-4 text-[15px] leading-8 text-[var(--color-secondary)]">
            By using shriyashsharma.com you agree to these simple terms.
          </p>
        </header>

        <div className="mt-8 grid max-w-3xl gap-8 text-[14px] leading-7 text-[var(--color-secondary)]">
          <section className="grid gap-2">
            <h2 className="text-[18px] font-semibold text-[var(--color-foreground)]">
              Personal site
            </h2>
            <p>
              This website presents my work, writing, and experiments. Content is provided
              as-is for informational purposes. Projects and demos may change or be removed
              without notice.
            </p>
          </section>

          <section className="grid gap-2">
            <h2 className="text-[18px] font-semibold text-[var(--color-foreground)]">
              Acceptable use
            </h2>
            <p>
              Do not attempt to disrupt the site, abuse APIs, scrape aggressively, or use
              the assistant / AI Lab tools to generate harmful or unlawful content.
            </p>
          </section>

          <section className="grid gap-2">
            <h2 className="text-[18px] font-semibold text-[var(--color-foreground)]">
              Privacy
            </h2>
            <p>
              How visitor signals and contact data are handled is described on the{" "}
              <a
                href="/privacy"
                className="text-[var(--color-foreground)] underline underline-offset-4"
              >
                Privacy
              </a>{" "}
              page.
            </p>
          </section>

          <section className="grid gap-2">
            <h2 className="text-[18px] font-semibold text-[var(--color-foreground)]">
              Contact
            </h2>
            <p>
              Questions: {siteConfig.author.email}
            </p>
          </section>
        </div>
      </Section>
    </PageShell>
  );
}
