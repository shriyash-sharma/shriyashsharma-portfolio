import type { Metadata } from "next";
import { Library } from "lucide-react";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import { GlossaryList, LearnHeader, LearnPageBody, RelatedLinks } from "@/features/ai-lab-learn";
import { GLOSSARY_TERMS } from "@/lib/ai-lab-learn/glossary";
import { CLAUDE_HUB_PAGE, GLOSSARY_PAGE, LEARN_INDEX_PAGE } from "@/lib/ai-lab-learn/pages";
import { definedTermSetJsonLd, learnMetadata } from "@/lib/ai-lab-learn/seo";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";

export const metadata: Metadata = learnMetadata(GLOSSARY_PAGE);

const TERMS = [...GLOSSARY_TERMS].sort((a, b) => a.term.localeCompare(b.term));

export default function GlossaryPage() {
  return (
    <>
      <JsonLdScript
        data={[
          definedTermSetJsonLd({
            name: "AI Lab glossary",
            description: GLOSSARY_PAGE.description,
            path: GLOSSARY_PAGE.path,
            terms: TERMS,
          }),
          breadcrumbJsonLd([
            { name: "Home", path: "/" },
            { name: "AI Lab", path: "/ai-lab" },
            { name: "Glossary", path: GLOSSARY_PAGE.path },
          ]),
        ]}
      />
      <PageShell>
        <LearnPageBody
          header={
            <LearnHeader
              icon={Library}
              badge="Glossary"
              title="AI glossary in plain language"
              intro={
                <p>
                  Short, simple definitions of the AI words you keep running into. Search for
                  a word, or scroll. Where there is a deeper guide or a tool to try, you will
                  find a link.
                </p>
              }
            />
          }
        >
          <GlossaryList terms={TERMS} />
          <RelatedLinks
            items={[
              {
                href: LEARN_INDEX_PAGE.path,
                title: "AI explainers",
                description: "Short reads on embeddings, chunking, search and RAG.",
              },
              {
                href: CLAUDE_HUB_PAGE.path,
                title: CLAUDE_HUB_PAGE.shortTitle,
                description: "Agents, tools, structured output and context, in plain words.",
              },
            ]}
          />
        </LearnPageBody>
      </PageShell>
    </>
  );
}
