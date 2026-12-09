import type { Metadata } from "next";
import { Layers } from "lucide-react";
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

const PAGE = getLearnPage("/ai-lab/learn/context-window-vs-rag");

export const metadata: Metadata = learnMetadata(PAGE);

const FAQ = [
  {
    question: "Do big context windows make RAG unnecessary?",
    answer:
      "No. A big window lets you paste more, but you still pay for every token on every request, and the model can still miss a detail buried in a long prompt. RAG keeps prompts short and focused. Big windows and RAG work well together.",
  },
  {
    question: "When should I just paste the whole document?",
    answer:
      "When the document is small enough to fit comfortably, you ask about it only a few times, and the answer may need the whole thing, like a summary of a single report.",
  },
  {
    question: "What is a token?",
    answer:
      "A token is a small piece of text, often part of a word. Models count their limits and prices in tokens. In English, one token is roughly four characters on average, but it varies.",
  },
];

export default function ContextWindowVsRagPage() {
  return (
    <>
      <JsonLdScript data={learnPageJsonLd(PAGE, FAQ)} />
      <PageShell>
        <LearnPageBody
          header={
            <LearnHeader
              icon={Layers}
              badge="Explainer"
              backHref="/ai-lab/learn"
              backLabel="All explainers"
              title="Context window vs RAG: which do you need?"
              intro={
                <p>
                  Models can now read a lot of text in one go. So why do people still build
                  search systems in front of them? This page explains the difference and
                  helps you choose.
                </p>
              }
            />
          }
        >
          <Callout title="In one line">
            <p>
              The context window is how much the model can read at once. RAG is a way to
              pick only the parts worth reading.
            </p>
          </Callout>

          <Topic title="What a context window is">
            <p>
              The <strong>context window</strong> is the most text a model can look at in one
              request. It is counted in <strong>tokens</strong>, which are small pieces of text,
              often part of a word. Everything counts toward it: your instructions, the chat
              so far, any documents you paste, results from tools, and the reply itself.
            </p>
            <p>
              If you go over the limit, the request fails or something gets cut off. Even
              under the limit, a very long prompt costs more and takes longer.
            </p>
          </Topic>

          <Topic title="What RAG is">
            <p>
              <strong>RAG</strong> stands for retrieval-augmented generation. Instead of pasting
              everything, you{" "}
              <TextLink href="/ai-lab/learn/what-is-chunking">cut your documents into chunks</TextLink>,
              store them, and search them when a question comes in. Only the best few chunks
              go into the prompt. The model answers from those.
            </p>
          </Topic>

          <Topic title="Paste it all, or search first?">
            <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
              <table className="w-full min-w-[520px] text-left text-[13px]">
                <thead className="bg-[var(--color-surface)] text-[var(--color-foreground)]">
                  <tr>
                    <th className="px-3 py-2 font-medium"> </th>
                    <th className="px-3 py-2 font-medium">Paste everything</th>
                    <th className="px-3 py-2 font-medium">RAG (search first)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  <tr>
                    <td className="px-3 py-2 font-medium text-[var(--color-foreground)]">How much text</td>
                    <td className="px-3 py-2">Has to fit in the window</td>
                    <td className="px-3 py-2">Can be far bigger than the window</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-[var(--color-foreground)]">Cost per question</td>
                    <td className="px-3 py-2">You pay for all of it, every time</td>
                    <td className="px-3 py-2">You pay for a few chunks</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-[var(--color-foreground)]">Setup</td>
                    <td className="px-3 py-2">None</td>
                    <td className="px-3 py-2">Chunking, embeddings and a search index</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-[var(--color-foreground)]">Risk</td>
                    <td className="px-3 py-2">Key detail gets lost in a long prompt</td>
                    <td className="px-3 py-2">Search misses the right chunk</td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 font-medium text-[var(--color-foreground)]">Good for</td>
                    <td className="px-3 py-2">One document, a few questions, whole-document tasks</td>
                    <td className="px-3 py-2">Many documents, many users, fresh data</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Topic>

          <Topic title="A simple way to decide">
            <ul className="list-disc pl-5">
              <li>Your text fits easily and you ask about it a handful of times? Paste it.</li>
              <li>The task needs the whole thing, like a summary? Paste it.</li>
              <li>You have lots of documents, or they change often? Use RAG.</li>
              <li>Many people ask questions all day? Use RAG, because cost adds up fast.</li>
            </ul>
            <p>
              You can also mix them. Use RAG to find the right document, then paste that
              whole document into a large window. If the same long text goes into many
              requests, look at{" "}
              <TextLink href="/ai-lab/building-with-claude/prompt-caching-and-compaction">prompt caching</TextLink>,
              which can make repeat reads much cheaper.
            </p>
          </Topic>

          <TryTool
            href={AI_LAB_TOOL_LINKS.contextWindow.href}
            label={AI_LAB_TOOL_LINKS.contextWindow.label}
            text="Paste text, count its tokens, and see what happens when it outgrows a model's window."
          />

          <FaqList items={FAQ} />

          <RelatedLinks
            items={[
              {
                href: AI_LAB_TOOL_LINKS.rag.href,
                title: AI_LAB_TOOL_LINKS.rag.label,
                description: "Follow a RAG answer step by step, from chunks to the final reply.",
              },
              {
                href: "/ai-lab/learn/what-is-chunking",
                title: "What is chunking in RAG?",
                description: "How documents get cut into searchable pieces.",
              },
              {
                href: "/ai-lab/building-with-claude/prompt-caching-and-compaction",
                title: "Prompt caching and compaction",
                description: "Two ways to manage long prompts and long chats.",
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
