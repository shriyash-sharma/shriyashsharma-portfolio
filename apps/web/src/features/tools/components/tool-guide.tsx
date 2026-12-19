import { Section } from "@/components/layout/section";
import type { ToolContent } from "@/lib/tools/content";

import { RelatedTools } from "./related-tools";

/**
 * Server-rendered guide and FAQ under each tool. This is the crawlable text
 * search engines rank the page on; the FAQ matches the page's FAQPage JSON-LD.
 */
export function ToolGuide({ content, tool }: { content: ToolContent; tool: string }) {
  return (
    <Section
      as="article"
      className="border-t border-[var(--color-border)] pt-12"
      aria-label={content.heading}
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-10">
        <header className="flex flex-col gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-muted)]">
            Guide
          </span>
          <h2 className="text-[24px] font-medium tracking-[-0.015em] text-[var(--color-foreground)] sm:text-[28px]">
            {content.heading}
          </h2>
          <p className="text-[14px] leading-relaxed text-[var(--color-secondary)]">{content.summary}</p>
        </header>

        {content.sections.map((section) => (
          <section key={section.title} className="flex flex-col gap-3">
            <h3 className="text-[18px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">
              {section.title}
            </h3>
            <div className="flex flex-col gap-3 text-[14.5px] leading-relaxed text-[var(--color-secondary)]">
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph.slice(0, 40)}>{paragraph}</p>
              ))}
            </div>
          </section>
        ))}

        <section className="flex flex-col gap-5" aria-labelledby={`faq-${tool}`}>
          <h3
            id={`faq-${tool}`}
            className="text-[18px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]"
          >
            Frequently asked questions
          </h3>
          <dl className="flex flex-col gap-5">
            {content.faq.map((item) => (
              <div key={item.question} className="flex flex-col gap-1.5">
                <dt className="text-[14.5px] font-medium text-[var(--color-foreground)]">{item.question}</dt>
                <dd className="text-[14px] leading-relaxed text-[var(--color-secondary)]">{item.answer}</dd>
              </div>
            ))}
          </dl>
        </section>

        <RelatedTools current={tool} />
      </div>
    </Section>
  );
}
