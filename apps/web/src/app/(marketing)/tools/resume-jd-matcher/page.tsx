import type { Metadata } from "next";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import { Section } from "@/components/layout/section";
import { BuiltByBanner, ResumeJdMatcher, ToolGuide, ToolPageHeader, ToolsHireCta } from "@/features/tools";
import { RESUME_MATCHER_CONTENT as CONTENT } from "@/lib/tools/content";
import { getRecruiterTool, TOOLS_HUB_PATH } from "@/lib/tools/registry";
import { breadcrumbJsonLd, faqPageJsonLd, webApplicationJsonLd } from "@/lib/seo/json-ld";
import { pageMetadata, pageSeo } from "@/lib/seo/metadata";

export const metadata: Metadata = pageMetadata("toolsResumeMatcher", {
  title: "Resume vs Job Description Matcher | Free Resume Keyword Checker",
});

const tool = getRecruiterTool("resume-jd-matcher");

export default function ResumeJdMatcherPage() {
  return (
    <>
      <JsonLdScript
        data={[
          webApplicationJsonLd({
            name: tool.title,
            description: pageSeo.toolsResumeMatcher.description,
            path: tool.href,
            keywords: tool.keywords,
            featureList: ["Weighted keyword match score", "Missing and matched keywords", "Tech and HR synonym matching", "Runs fully in the browser"],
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
              heading="Resume vs Job Description Keyword Matcher"
              intro={tool.description}
            />
            <BuiltByBanner tool={tool.slug} />
            <ResumeJdMatcher />
            <ToolsHireCta tool={tool.slug} />
          </div>
        </Section>
        <ToolGuide content={CONTENT} tool={tool.slug} />
      </PageShell>
    </>
  );
}
