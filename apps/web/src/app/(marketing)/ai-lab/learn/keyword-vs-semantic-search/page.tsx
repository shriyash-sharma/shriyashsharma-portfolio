import type { Metadata } from "next";
import { Search } from "lucide-react";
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

const PAGE = getLearnPage("/ai-lab/learn/keyword-vs-semantic-search");

export const metadata: Metadata = learnMetadata(PAGE);

const FAQ = [
  {
    question: "Is semantic search better than keyword search?",
    answer:
      "Not always. Semantic search is better when people use different words for the same idea. Keyword search is better for exact things like names, product codes and error messages. Many real systems use both.",
  },
  {
    question: "What is hybrid search?",
    answer:
      "Hybrid search runs a keyword search and a semantic search, then merges the two result lists. You get exact matches and meaning matches in one list.",
  },
  {
    question: "Does semantic search need AI?",
    answer:
      "It needs an embedding model to turn text into numbers. That model is a kind of AI, but it is small and cheap next to a chat model, and you only run it once per document.",
  },
];

const EXAMPLES = [
  {
    query: "how do I get my money back",
    keyword: "Misses “Refund policy”. No shared words.",
    semantic: "Finds “Refund policy”. Same meaning.",
    winner: "Semantic",
  },
  {
    query: "error E1042",
    keyword: "Finds the one page that mentions E1042.",
    semantic: "May return general error pages that feel similar.",
    winner: "Keyword",
  },
  {
    query: "laptop won't turn on",
    keyword: "Misses “Notebook has no power”.",
    semantic: "Finds it. Laptop and notebook mean the same here.",
    winner: "Semantic",
  },
  {
    query: "Priya Sharma invoice",
    keyword: "Finds invoices with that exact name.",
    semantic: "May mix in other people's invoices.",
    winner: "Keyword",
  },
];

export default function KeywordVsSemanticPage() {
  return (
    <>
      <JsonLdScript data={learnPageJsonLd(PAGE, FAQ)} />
      <PageShell>
        <LearnPageBody
          header={
            <LearnHeader
              icon={Search}
              badge="Explainer"
              backHref="/ai-lab/learn"
              backLabel="All explainers"
              title="Keyword search vs semantic search"
              intro={
                <p>
                  Keyword search looks for your exact words. Semantic search looks for your
                  meaning. Each one wins in different places, and the best systems often use
                  both.
                </p>
              }
            />
          }
        >
          <Callout title="In one line">
            <p>
              Keyword search matches words. Semantic search matches meaning, using{" "}
              <TextLink href="/ai-lab/learn/what-are-embeddings">embeddings</TextLink>.
            </p>
          </Callout>

          <Topic title="How keyword search works">
            <p>
              Keyword search is the classic kind. It builds an index, like the index at the
              back of a book, that lists which documents contain which words. When you
              search, it finds documents with your words and ranks them. A common way to
              rank is called <strong>BM25</strong>. It gives more weight to rare words
              and to words that show up often in a document.
            </p>
            <p>
              It is fast and easy to explain. Its weak spot is wording. If you type
              &ldquo;car&rdquo; and the page says &ldquo;vehicle&rdquo;, keyword search can miss it.
            </p>
          </Topic>

          <Topic title="How semantic search works">
            <p>
              Semantic search turns every document into an embedding, a list of numbers that
              stands for its meaning. It does the same with your question. Then it finds the
              documents whose numbers are closest to the question&apos;s numbers, usually with{" "}
              <TextLink href="/ai-lab/learn/cosine-similarity-explained">cosine similarity</TextLink>.
            </p>
            <p>
              Because it compares meaning, it handles synonyms and loose wording well. Its
              weak spot is exactness. Codes, names and rare terms can get blurred.
            </p>
          </Topic>

          <Topic title="Side by side">
            <div className="overflow-x-auto rounded-xl border border-[var(--color-border)]">
              <table className="w-full min-w-[560px] text-left text-[13px]">
                <thead className="bg-[var(--color-surface)] text-[var(--color-foreground)]">
                  <tr>
                    <th className="px-3 py-2 font-medium">Search for</th>
                    <th className="px-3 py-2 font-medium">Keyword search</th>
                    <th className="px-3 py-2 font-medium">Semantic search</th>
                    <th className="px-3 py-2 font-medium">Better here</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-border)]">
                  {EXAMPLES.map((row) => (
                    <tr key={row.query}>
                      <td className="px-3 py-2 font-mono text-[12px] text-[var(--color-foreground)]">{row.query}</td>
                      <td className="px-3 py-2">{row.keyword}</td>
                      <td className="px-3 py-2">{row.semantic}</td>
                      <td className="px-3 py-2 font-medium text-[var(--color-foreground)]">{row.winner}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Topic>

          <Topic title="Why not both? Hybrid search">
            <p>
              Hybrid search runs both kinds and merges the lists. Exact matches for codes and
              names rise to the top, and meaning matches fill in the gaps. Many search
              engines and vector databases support this out of the box.
            </p>
            <p>
              Some systems add one more step called <strong>reranking</strong>. A second,
              more careful model rereads the top results and puts the best ones first.
            </p>
          </Topic>

          <Topic title="Which one should you pick?">
            <ul className="list-disc pl-5">
              <li>Users search for codes, names or exact phrases: start with keyword search.</li>
              <li>Users ask questions in their own words: add semantic search.</li>
              <li>You are building a chatbot over your documents with{" "}
                <TextLink href="/ai-lab/rag-explorer">RAG</TextLink>: try hybrid, and test with real questions.
              </li>
            </ul>
          </Topic>

          <TryTool
            href={AI_LAB_TOOL_LINKS.semanticSearch.href}
            label={AI_LAB_TOOL_LINKS.semanticSearch.label}
            text="Type a question and compare exact-word matching with meaning-based results."
          />

          <FaqList items={FAQ} />

          <RelatedLinks
            items={[
              {
                href: "/ai-lab/learn/cosine-similarity-explained",
                title: "Cosine similarity explained",
                description: "The score behind semantic search.",
              },
              {
                href: AI_LAB_TOOL_LINKS.vectorSearch.href,
                title: AI_LAB_TOOL_LINKS.vectorSearch.label,
                description: "See how vector search ranks results and trades accuracy for speed.",
              },
              {
                href: "/ai-lab/learn/what-is-chunking",
                title: "What is chunking in RAG?",
                description: "How documents are cut up before they are searched.",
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
