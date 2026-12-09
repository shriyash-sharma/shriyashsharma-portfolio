import type { Metadata } from "next";
import { Compass } from "lucide-react";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import {
  Callout,
  CodeBlock,
  CosineSimilarityDemo,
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

const PAGE = getLearnPage("/ai-lab/learn/cosine-similarity-explained");

export const metadata: Metadata = learnMetadata(PAGE);

const FAQ = [
  {
    question: "What does a cosine similarity of 1 mean?",
    answer:
      "It means the two vectors point in exactly the same direction. For text embeddings, that means the two texts have the same meaning as far as the model can tell.",
  },
  {
    question: "Can cosine similarity be negative?",
    answer:
      "Yes. The score runs from -1 to 1. A negative score means the vectors point in opposite directions. With modern text embeddings, scores below zero are rare, and most unrelated texts land near zero or a bit above it.",
  },
  {
    question: "What is a good cosine similarity score for search?",
    answer:
      "There is no single number. It depends on the embedding model and your data. Look at real results, see where good matches stop, and set your cut-off there.",
  },
  {
    question: "Why use cosine similarity and not plain distance?",
    answer:
      "Cosine similarity looks only at direction, not length. So a short note and a long article on the same topic can still score as close. Many embedding models return vectors of length 1, and then cosine similarity and the dot product give the same ranking.",
  },
];

export default function CosineSimilarityPage() {
  return (
    <>
      <JsonLdScript data={learnPageJsonLd(PAGE, FAQ)} />
      <PageShell>
        <LearnPageBody
          header={
            <LearnHeader
              icon={Compass}
              badge="Explainer"
              backHref="/ai-lab/learn"
              backLabel="All explainers"
              title="Cosine similarity explained simply"
              intro={
                <p>
                  When an AI search tool says two pieces of text are &ldquo;similar&rdquo;, it
                  usually means their cosine similarity is high. Here is what that score
                  means, with a small demo you can play with.
                </p>
              }
            />
          }
        >
          <Callout title="In one line">
            <p>
              Cosine similarity is a score from -1 to 1 that says how closely two arrows
              point the same way. In AI search, the arrows are{" "}
              <TextLink href="/ai-lab/learn/what-are-embeddings">embeddings</TextLink>, so a high
              score means similar meaning.
            </p>
          </Callout>

          <Topic title="Think of arrows">
            <p>
              An embedding is a list of numbers. You can draw it as an arrow that starts in
              the middle of a graph. Two numbers make an arrow on flat paper. Real
              embeddings have hundreds of numbers, so their arrows live in a space you
              can&apos;t picture. The math works the same way.
            </p>
            <p>
              Cosine similarity ignores how long the arrows are. It only asks one thing:
              how much do they point the same way?
            </p>
            <ul className="list-disc pl-5">
              <li><strong>Same direction:</strong> score 1. Same meaning.</li>
              <li><strong>Right angle:</strong> score 0. Nothing in common.</li>
              <li><strong>Opposite directions:</strong> score -1.</li>
            </ul>
          </Topic>

          <Topic title="Try it">
            <p>Move the two sliders. Watch the angle and the score change together.</p>
          </Topic>
          <CosineSimilarityDemo />

          <Topic title="The math, in three steps">
            <p>
              You don&apos;t need to do this by hand, but it helps to see that there is no magic.
            </p>
            <ol className="list-decimal pl-5">
              <li>Multiply the matching numbers of the two lists, then add them up. This is the <strong>dot product</strong>.</li>
              <li>Work out the length of each arrow.</li>
              <li>Divide the dot product by the two lengths multiplied together.</li>
            </ol>
            <CodeBlock
              label="cosine similarity in a few lines of JavaScript"
              code={`function cosineSimilarity(a, b) {
  let dot = 0, lenA = 0, lenB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    lenA += a[i] * a[i];
    lenB += b[i] * b[i];
  }
  return dot / (Math.sqrt(lenA) * Math.sqrt(lenB));
}

cosineSimilarity([1, 2, 3], [2, 4, 6]); // 1 (same direction)`}
            />
            <p>
              Many embedding models already return arrows of length 1. Then step 3 does
              nothing, and the dot product alone gives the score. That makes search faster.
            </p>
          </Topic>

          <Topic title="How search uses it">
            <p>
              A search system turns your question into an embedding. It compares that
              embedding with the embedding of every document, or a smart shortlist of them,
              and sorts by score. The top few results go back to you, or to a chatbot that
              uses them to answer. That last part is called{" "}
              <TextLink href="/ai-lab/rag-explorer">RAG</TextLink>.
            </p>
            <p>
              Scores only make sense next to each other. A 0.62 can be a great match with
              one model and a weak one with another. Compare the ranking, not the raw number.
            </p>
          </Topic>

          <TryTool
            href={AI_LAB_TOOL_LINKS.vectorSearch.href}
            label={AI_LAB_TOOL_LINKS.vectorSearch.label}
            text="Rank real documents by cosine similarity and see what changes when you raise the minimum score."
          />

          <FaqList items={FAQ} />

          <RelatedLinks
            items={[
              {
                href: "/ai-lab/learn/what-are-embeddings",
                title: "What are embeddings?",
                description: "Where the arrows come from.",
              },
              {
                href: "/ai-lab/learn/keyword-vs-semantic-search",
                title: "Keyword vs semantic search",
                description: "When matching meaning beats matching words, and when it doesn't.",
              },
              {
                href: AI_LAB_TOOL_LINKS.semanticSearch.href,
                title: AI_LAB_TOOL_LINKS.semanticSearch.label,
                description: "Search a small set of documents by meaning.",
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
