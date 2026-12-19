import type { Metadata } from "next";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { BuiltByBanner, NoticePeriodCalculator, ToolGuide, ToolPageHeader, ToolsHireCta } from "@/features/tools";
import { NOTICE_PERIOD_CONTENT as CONTENT } from "@/lib/tools/content";
import { getRecruiterTool, TOOLS_HUB_PATH } from "@/lib/tools/registry";
import { breadcrumbJsonLd, faqPageJsonLd, webApplicationJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata, pageSeo } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata("toolsNoticePeriod", {
  title: "Notice Period Calculator | Last Working Day & Buyout Calculator",
});

const tool = getRecruiterTool("notice-period-calculator");

export default function NoticePeriodCalculatorPage() {
  return (
    <>
      <JsonLdScript
        data={[
          webApplicationJsonLd({
            name: tool.title,
            description: pageSeo.toolsNoticePeriod.description,
            path: tool.href,
            keywords: tool.keywords,
            featureList: ["Days, weeks and months", "Calendar or working days", "Public holidays", "Notice buyout amount", "Add to calendar"],
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "Recruiter tools", path: TOOLS_HUB_PATH },
            { name: tool.title, path: tool.href },
          ]),
          faqPageJsonLd(CONTENT.faq),
        ]}
      />
      <PageShell>
        <Section>
          <div className="flex flex-col gap-8">
            <ToolPageHeader
              tool={tool}
              heading="Notice Period & Last Working Day Calculator"
              intro={tool.description}
            />
            <BuiltByBanner tool={tool.slug} />
            <NoticePeriodCalculator />
            <ToolsHireCta tool={tool.slug} />
          </div>
        </Section>
        <ToolGuide content={CONTENT} tool={tool.slug} />
      </PageShell>
    </>
  );
}
