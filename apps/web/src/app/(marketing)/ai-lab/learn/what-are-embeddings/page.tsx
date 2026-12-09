import type { Metadata } from "next";
import { Boxes } from "lucide-react";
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

const PAGE = getLearnPage("/ai-lab/learn/what-are-embeddings");

export const metadata: Metadata = learnMetadata(PAGE);

const FAQ = [
  {
    question: "What is an embedding in simple words?",
    answer:
      "An embedding is a list of numbers that stands for the meaning of a piece of text. Texts that mean similar things get similar lists of numbers, so a computer can measure how close two meanings are.",
  },
  {
    question: "How many numbers are in an embedding?",
    answer:
      "It depends on the model. Common sizes run from a few hundred to a few thousand numbers. You don't read these numbers yourself. You only compare them.",
  },
  {
    question: "Are embeddings the same as tokens?",
    answer:
      "No. Tokens are the small pieces of text a model reads. An embedding is a list of numbers made from a whole word, sentence or chunk, and it captures meaning.",
  },
  {
    question: "Do I need to train my own embedding model?",
    answer:
      "Usually not. Most teams use a ready-made embedding model from a provider or an open-source library. You send text in and get numbers back.",
  },
];

export default function WhatAreEmbeddingsPage() {
  return (
    <>
      <JsonLdScript data={learnPageJsonLd(PAGE, FAQ)} />
      <PageShell>
        <LearnPageBody
          header={
            <LearnHeader
              icon={Boxes}
              badge="Explainer"
              backHref="/ai-lab/learn"
              backLabel="All explainers"
              title="What are embeddings? A simple explanation"
              intro={
                <p>
                  Computers are good with numbers and bad with meaning. Embeddings
                  close that gap. They turn text into numbers, so a computer can tell
                  that &ldquo;puppy&rdquo; and &ldquo;young dog&rdquo; mean nearly the same thing.
                </p>
              }
            />
          }
        >
          <Callout title="In one line">
            <p>
              An embedding is a list of numbers that stands for what a piece of text
              means. Similar meanings get similar numbers.
            </p>
          </Callout>

          <Topic title="A map of meaning">
            <p>
              Picture a big map. Every word or sentence gets a spot on it. Words with
              related meanings sit close together. &ldquo;Cat&rdquo; and &ldquo;kitten&rdquo; are
              neighbours. &ldquo;Cat&rdquo; and &ldquo;invoice&rdquo; are far apart.
            </p>
            <p>
              An embedding is the address of a spot on that map. On a paper map, an
              address is two numbers. An embedding uses hundreds or thousands of numbers,
              so it can capture many shades of meaning at once. You can&apos;t picture that
              many directions, but the idea is the same: close spots mean similar meaning.
            </p>
          </Topic>

          <Topic title="How text becomes numbers">
            <p>
              You send text to an <strong>embedding model</strong>. That is a model trained
              on lots of text to place similar meanings near each other. It sends back one
              list of numbers, called a <strong>vector</strong>. A vector is just a list of
              numbers in a fixed order.
            </p>
            <p>
              The same model always gives the same kind of list. That matters. You can only
              compare embeddings made by the same model, because each model draws its own map.
            </p>
          </Topic>

          <Topic title="Why they are useful">
            <p>
              Once text is numbers, you can measure distance. The most common way is
              called <TextLink href="/ai-lab/learn/cosine-similarity-explained">cosine similarity</TextLink>.
              It gives a score for how close two meanings are.
            </p>
            <p>That one trick powers a lot of everyday AI features:</p>
            <ul className="list-disc pl-5">
              <li>
                <strong>Search by meaning.</strong> A search for &ldquo;how do I get my money
                back&rdquo; finds the page titled &ldquo;Refund policy&rdquo;, even with no shared words.
              </li>
              <li>
                <strong>RAG.</strong> Before a chatbot answers, it uses embeddings to find the
                parts of your documents that match the question.
              </li>
              <li>
                <strong>Finding duplicates.</strong> Two support tickets about the same bug end up
                close together.
              </li>
              <li>
                <strong>Grouping.</strong> Customer reviews sort themselves into topics like price
                or delivery.
              </li>
            </ul>
          </Topic>

          <Topic title="Where embeddings fall short">
            <p>
              Embeddings capture general meaning, so they can blur exact details. A product
              code like &ldquo;X-200&rdquo; and &ldquo;X-300&rdquo; may look almost the same to them. That
              is why many search systems mix embeddings with plain{" "}
              <TextLink href="/ai-lab/learn/keyword-vs-semantic-search">keyword search</TextLink>.
            </p>
            <p>
              They also only know what their model learned. Very new slang or your
              company&apos;s private jargon may land in odd places on the map.
            </p>
          </Topic>

          <TryTool
            href={AI_LAB_TOOL_LINKS.embeddings.href}
            label={AI_LAB_TOOL_LINKS.embeddings.label}
            text="See words placed on a 2D map of meaning and spot which ones end up close together."
          />

          <FaqList items={FAQ} />

          <RelatedLinks
            items={[
              {
                href: "/ai-lab/learn/cosine-similarity-explained",
                title: "Cosine similarity explained",
                description: "How to score how close two embeddings are.",
              },
              {
                href: "/ai-lab/learn/what-is-chunking",
                title: "What is chunking in RAG?",
                description: "Why long documents get cut into pieces before they are embedded.",
              },
              {
                href: AI_LAB_TOOL_LINKS.vectorSearch.href,
                title: AI_LAB_TOOL_LINKS.vectorSearch.label,
                description: "Watch a search rank documents by how close their embeddings are.",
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
