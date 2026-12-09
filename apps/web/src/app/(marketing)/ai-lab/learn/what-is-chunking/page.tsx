import type { Metadata } from "next";
import { Scissors } from "lucide-react";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import {
  Callout,
  ChunkingDemo,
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

const PAGE = getLearnPage("/ai-lab/learn/what-is-chunking");

export const metadata: Metadata = learnMetadata(PAGE);

const FAQ = [
  {
    question: "What is a good chunk size for RAG?",
    answer:
      "There is no perfect size. Many teams start somewhere between a short paragraph and a page, then test with real questions. If answers miss context, try bigger chunks. If search returns lots of noise, try smaller ones.",
  },
  {
    question: "What is chunk overlap?",
    answer:
      "Overlap means the end of one chunk is repeated at the start of the next. It lowers the chance that an important sentence gets cut in half between two chunks.",
  },
  {
    question: "Should I split by characters, sentences or headings?",
    answer:
      "Splitting on natural breaks, like headings, paragraphs or sentences, usually works better than cutting at a fixed character count, because each chunk keeps a complete thought.",
  },
  {
    question: "Why not just send the whole document to the model?",
    answer:
      "Sometimes you can. But long prompts cost more, take longer, and can bury the one line that matters. Chunking lets search pick only the parts that answer the question.",
  },
];

export default function WhatIsChunkingPage() {
  return (
    <>
      <JsonLdScript data={learnPageJsonLd(PAGE, FAQ)} />
      <PageShell>
        <LearnPageBody
          header={
            <LearnHeader
              icon={Scissors}
              badge="Explainer"
              backHref="/ai-lab/learn"
              backLabel="All explainers"
              title="What is chunking in RAG?"
              intro={
                <p>
                  Before an AI can search your documents, they get cut into small pieces
                  called chunks. How you cut them decides what the AI gets to read. This
                  page shows why, with a demo you can change.
                </p>
              }
            />
          }
        >
          <Callout title="In one line">
            <p>
              Chunking means splitting long documents into small pieces, so search can
              hand the model just the piece that answers the question.
            </p>
          </Callout>

          <Topic title="Why cut documents up at all?">
            <p>
              <TextLink href="/ai-lab/rag-explorer">RAG</TextLink> stands for
              retrieval-augmented generation. It means: find the right text first, then let
              the model answer using it. The &ldquo;find&rdquo; step works best on small pieces.
            </p>
            <p>
              Think of a 50-page manual. If you store it as one block, every question
              matches the whole manual, and the model has to dig through all 50 pages. If
              you store it as 200 small chunks, search can return the three chunks that
              talk about refunds and skip the rest.
            </p>
            <p>
              Each chunk gets its own{" "}
              <TextLink href="/ai-lab/learn/what-are-embeddings">embedding</TextLink>, a list of
              numbers that stands for its meaning. Search compares your question with those
              embeddings and picks the closest ones.
            </p>
          </Topic>

          <Topic title="Try it: change the size and the overlap">
            <p>
              The text below is a short help page. Move the sliders and watch where the
              cuts land. Keep an eye on the refund question.
            </p>
          </Topic>
          <ChunkingDemo />

          <Topic title="Too big or too small?">
            <p>
              <strong>Chunks that are too big</strong> mix several topics together. Their
              embedding becomes a blurry average, so search matches them less sharply. They
              also fill up the model&apos;s{" "}
              <TextLink href="/ai-lab/context-window-visualizer">context window</TextLink> faster.
            </p>
            <p>
              <strong>Chunks that are too small</strong> lose context. A chunk that just says
              &ldquo;They usually show up in 5 to 7 working days&rdquo; doesn&apos;t say what
              &ldquo;they&rdquo; are. Search may skip it, or the model may misread it.
            </p>
            <p>
              <strong>Overlap</strong> helps at the edges. Repeating a little text between
              neighbouring chunks makes it less likely that one fact gets split in two.
              The cost is a bit of duplicate text to store and search.
            </p>
          </Topic>

          <Topic title="Smarter ways to cut">
            <ul className="list-disc pl-5">
              <li>
                <strong>Follow the structure.</strong> Split on headings, then paragraphs, then
                sentences. Each chunk keeps a whole thought.
              </li>
              <li>
                <strong>Add a label.</strong> Put the page title or section heading at the top of
                each chunk, so a small chunk still says what it is about.
              </li>
              <li>
                <strong>Keep tables and code whole.</strong> Half a table is hard to understand.
              </li>
              <li>
                <strong>Test with real questions.</strong> Write ten questions people actually ask,
                and check that search finds the right chunk for each one.
              </li>
            </ul>
          </Topic>

          <TryTool
            href={AI_LAB_TOOL_LINKS.rag.href}
            label={AI_LAB_TOOL_LINKS.rag.label}
            text="Paste your own text, pick a chunk size and overlap, and follow every step of a RAG answer."
          />

          <FaqList items={FAQ} />

          <RelatedLinks
            items={[
              {
                href: "/ai-lab/learn/context-window-vs-rag",
                title: "Context window vs RAG",
                description: "When to paste everything and when to search first.",
              },
              {
                href: "/ai-lab/learn/what-are-embeddings",
                title: "What are embeddings?",
                description: "How each chunk gets turned into numbers.",
              },
              {
                href: AI_LAB_TOOL_LINKS.contextWindow.href,
                title: AI_LAB_TOOL_LINKS.contextWindow.label,
                description: "See how much text fits in a model's window.",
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
