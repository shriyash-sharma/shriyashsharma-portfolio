import type { Metadata } from "next";
import { ListOrdered } from "lucide-react";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import {
  Callout,
  FaqList,
  LearnHeader,
  LearnPageBody,
  RelatedLinks,
  TextLink,
  Topic,
  TryTool,
} from "@/features/ai-lab-learn";
import { AI_LAB_TOOL_LINKS, getLearnPage } from "@/lib/ai-lab-learn/pages";
import { learnMetadata, learnPageJsonLd } from "@/lib/ai-lab-learn/seo";

const PAGE = getLearnPage("/ai-lab/learn/how-many-chunks-should-rag-retrieve");

export const metadata: Metadata = learnMetadata(PAGE);

const FAQ = [
  {
    question: "How many chunks should RAG retrieve to start?",
    answer:
      "Start with about 4 chunks. That is a good middle ground: enough text for the AI to see the full answer, and not so much that it gets distracted. Then change the number based on the answers you see.",
  },
  {
    question: "What if the answer is missing a detail?",
    answer:
      "Try one or two more chunks, for example 5 or 6. The detail may be in a chunk that did not make the top list. Check that the answer now includes it before you keep the change.",
  },
  {
    question: "What if the answer includes off-topic text?",
    answer:
      "Try fewer chunks, such as 2 or 3. Extra chunks can add noise, and the AI may mix in facts that do not answer the question.",
  },
  {
    question: "Does a bigger number always mean a better answer?",
    answer:
      "No. More chunks mean a longer prompt. That costs more, runs slower, and can bury the one line that matters. Test the number with real questions instead of picking the biggest one.",
  },
];

export default function HowManyChunksPage() {
  return (
    <>
      <JsonLdScript data={learnPageJsonLd(PAGE, FAQ)} />
      <PageShell>
        <LearnPageBody
          header={
            <LearnHeader
              icon={ListOrdered}
              badge="Explainer"
              backHref="/ai-lab/learn"
              backLabel="All explainers"
              title="How many chunks should RAG retrieve?"
              intro={
                <p>
                  When an AI looks things up in your documents, it does not read all of them.
                  It picks a few small pieces, called chunks. This page explains what chunks
                  are, what retrieve means, and a simple starting number you can test.
                </p>
              }
            />
          }
        >
          <Callout title="In one line">
            <p>
              Start with about 4 chunks, read the answers, and change the number only if the
              answers tell you to.
            </p>
          </Callout>

          <Topic title="What is a chunk?">
            <p>
              A chunk is a small piece of a longer document. It might be a paragraph, a few
              sentences, or a section of a help page. Before an AI can search your documents,
              the system cuts them into chunks, so each piece is small enough to compare with a
              question.
            </p>
            <p>
              Chunks are explained in more detail on the{" "}
              <TextLink href="/ai-lab/learn/what-is-chunking">chunking page</TextLink>.
            </p>
          </Topic>

          <Topic title="What does retrieve mean?">
            <p>
              To retrieve means to fetch. When you ask a question, the system compares it with
              every chunk and fetches the ones that look most relevant. The number you choose
              is how many chunks it fetches. In the{" "}
              <TextLink href="/ai-lab/rag-explorer">RAG Explorer</TextLink>, this setting is
              called &ldquo;Chunks to retrieve.&rdquo;
            </p>
            <p>
              The fetched chunks are then sent to the AI with your question. The AI writes its
              answer from those chunks, not from the whole document.
            </p>
          </Topic>

          <Topic title="Start with about 4 chunks">
            <p>
              Four is a practical place to begin. It gives the AI enough text to answer most
              questions, and the prompt stays short. Most people do not need a fancy formula
              to choose the number. They need a starting point and a way to check it.
            </p>
            <p>
              Keep the other settings at their usual values while you test. That way you can
              see the effect of the number alone.
            </p>
          </Topic>

          <Topic title="Adjust it by checking the answers">
            <ul className="list-disc pl-5">
              <li>
                <strong>The answer misses a detail.</strong> Try 5 or 6 chunks. The detail may
                sit in a chunk that just missed the top list.
              </li>
              <li>
                <strong>The answer mixes in unrelated facts.</strong> Try 2 or 3 chunks. Fewer
                chunks mean less noise.
              </li>
              <li>
                <strong>The answer is right and short.</strong> Keep the number. A right answer
                is the goal, and a smaller prompt is cheaper.
              </li>
            </ul>
            <p>
              Change one thing at a time, and run the same question again. Write down what you
              saw, so you can compare the results.
            </p>
          </Topic>

          <Topic title="Test with real questions">
            <p>
              Pick five to ten questions that people really ask about your documents. For each
              question, check whether the answer is correct and whether the chunks shown are
              the right ones. If most questions work at 4, you are done. If only some fail,
              look at those questions first.
            </p>
          </Topic>

          <TryTool
            href={AI_LAB_TOOL_LINKS.rag.href}
            label={AI_LAB_TOOL_LINKS.rag.label}
            text="Set the chunks to retrieve to 4, ask a question, then try 2 and 6 and compare the answers."
          />

          <FaqList items={FAQ} />

          <RelatedLinks
            items={[
              {
                href: "/ai-lab/learn/what-is-chunking",
                title: "What is chunking in RAG?",
                description: "How chunk size and overlap change what the AI reads.",
              },
              {
                href: "/ai-lab/learn/context-window-vs-rag",
                title: "Context window vs RAG",
                description: "When to paste everything and when to search first.",
              },
              {
                href: AI_LAB_TOOL_LINKS.rag.href,
                title: AI_LAB_TOOL_LINKS.rag.label,
                description: "Run the full pipeline and change the number yourself.",
              },
              {
                href: "/ai-lab/glossary",
                title: "AI glossary",
                description: "Short definitions of the words used on this page.",
              },
            ]}
          />
        </LearnPageBody>
      </PageShell>
    </>
  );
}
