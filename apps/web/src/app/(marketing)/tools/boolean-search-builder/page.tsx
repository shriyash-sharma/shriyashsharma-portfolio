import type { Metadata } from "next";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { BuiltByBanner, BooleanSearchBuilder, ToolGuide, ToolPageHeader, ToolsHireCta } from "@/features/tools";
import { BOOLEAN_SEARCH_CONTENT as CONTENT } from "@/lib/tools/content";
import { getRecruiterTool, TOOLS_HUB_PATH } from "@/lib/tools/registry";
import { breadcrumbJsonLd, faqPageJsonLd, webApplicationJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata, pageSeo } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata("toolsBooleanSearch", {
  title: "Boolean Search String Builder | Free LinkedIn & Google X-ray Generator",
});

const tool = getRecruiterTool("boolean-search-builder");

export default function BooleanSearchBuilderPage() {
  return (
    <>
      <JsonLdScript
        data={[
          webApplicationJsonLd({
            name: tool.title,
            description: pageSeo.toolsBooleanSearch.description,
            path: tool.href,
            keywords: tool.keywords,
            featureList: ["LinkedIn Boolean search", "Google X-ray for LinkedIn and GitHub", "Naukri and ATS format", "Shareable search links", "Google 32-word limit check"],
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
              heading="Boolean Search String Builder for Recruiters"
              intro={tool.description}
            />
            <BuiltByBanner tool={tool.slug} />
            <BooleanSearchBuilder />
            <ToolsHireCta tool={tool.slug} />
          </div>
        </Section>
        <ToolGuide content={CONTENT} tool={tool.slug} />
      </PageShell>
    </>
  );
}
