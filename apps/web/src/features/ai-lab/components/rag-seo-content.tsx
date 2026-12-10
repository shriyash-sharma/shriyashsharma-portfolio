import Link from "next/link";
import { Section } from "@/components/layout/section";
import { RAG_EXPLORER_FAQ } from "@/lib/ai-lab/faq";

/**
 * Substantial, crawlable educational content rendered below the interactive
 * tool. Plain server-rendered HTML (no accordions) so search engines index it
 * for RAG / embeddings / vector-search queries.
 */
export function RagSeoContent() {
  return (
    <Section
      as="article"
      className="border-t border-[var(--color-border)] pt-12"
      aria-label="Learn about RAG"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-10">
        <header className="flex flex-col gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-muted)]">
            Learn the concepts
          </span>
          <h2 className="text-[24px] font-medium tracking-[-0.015em] text-[var(--color-foreground)] sm:text-[28px]">
            Retrieval-Augmented Generation, explained
          </h2>
          <p className="text-[14px] leading-relaxed text-[var(--color-secondary)]">
            A plain-English guide to the ideas behind the tool above — RAG,
            embeddings, vector search, and how modern AI assistants stay
            accurate.
          </p>
        </header>

        <Topic title="What Is Retrieval-Augmented Generation (RAG)?">
          <p>
            Retrieval-Augmented Generation (RAG) is a way to build AI that joins a search system with a large language model. A plain model answers only from what it memorized in training. A RAG system first finds useful passages in an outside source of knowledge and gives them to the model as context. The model then writes an answer based on that evidence.
          </p>
          <p>
            RAG solves two problems that language models have on their own. First, a model&apos;s knowledge stops at its training date, so it cannot know recent events or your private documents. Second, models hallucinate: they give confident but wrong answers when they do not know. RAG finds trustworthy text and asks the model to answer from it, so replies stay current, accurate, and traceable to a source.
          </p>
          <p>
            This is why RAG is the usual pattern for documentation assistants, customer support bots, internal knowledge tools, and AI search. It turns a general model into an expert on your data, without costly retraining.
          </p>
        </Topic>
        <Topic title="How Embeddings Work">
          <p>
            An embedding turns a piece of text into a list of numbers, called a vector, that stands for its meaning. Embedding models are trained so that texts with similar meaning get similar vectors, and unrelated texts get different ones. The words &quot;car&quot; and &quot;automobile&quot; share no letters, but a good model puts their vectors very close together.
          </p>
          <p>
            Embeddings exist because keyword search is brittle. Searching for the exact word &quot;refund&quot; misses a document that says &quot;money back guarantee,&quot; even though both mean the same thing. Embeddings capture meaning, not spelling, so semantic search finds the right passage even when the words are different.
          </p>
          <p>
            The tool above uses the open-source model{" "}
            <code className="rounded bg-[var(--color-surface-2)] px-1 py-0.5 font-mono text-[12.5px]">
              BAAI/bge-large-en-v1.5
            </code>
            , which makes 1024-number vectors. Every chunk of your document, and your question, becomes one of these vectors, so they can be compared with simple math.
          </p>
        </Topic>
        <Topic title="What Is Vector Search?">
          <p>
            Vector search, also called semantic search, finds the stored vectors that are closest to a query vector. &quot;Closest&quot; is usually measured with cosine similarity, which compares the angle between two vectors. A score near 1.0 is a very strong match. A score near 0 means they are unrelated.
          </p>
          <p>
            When you ask a question, the system turns it into a vector with the same model used for the document chunks. Now the question and every chunk are in the same space, so a vector database can rank all the chunks by similarity and return the top matches, usually the top three to six. Many systems also set a minimum score to drop weak, off-topic matches.
          </p>
          <p>
            Vector databases such as pgvector, Pinecone, Weaviate, and Qdrant use approximate nearest neighbor methods (like HNSW) to search in milliseconds, even across millions of vectors. That speed is what makes real-time RAG possible.
          </p>
        </Topic>
        <Topic title="Why Chunking and Overlap Matter">
          <p>
            Documents are often too long to embed or send to a model in one piece, so RAG splits them into smaller passages called chunks. Good chunking keeps one idea or section together. If chunks are too big, retrieval gets vague. If they are too small, they lose the context that gives them meaning.
          </p>
          <p>
            Chunk overlap fixes a boundary problem. If a key sentence is split between two chunks, neither one holds the whole thought. By repeating a little text from the previous chunk, overlap makes sure ideas at a boundary still appear in full in at least one chunk. This improves retrieval recall.
          </p>
        </Topic>
        <Topic title="How Modern AI Assistants Use RAG">
          <p>
            A production AI assistant runs the pipeline you see in the tool above every time you ask a question. Ahead of time, it loads documents: it cuts them into chunks, embeds each chunk, and stores the vectors in a vector database. When you ask a question, it embeds your question, retrieves the most similar chunks, and builds a grounded prompt.
          </p>
          <p>
            That prompt joins a system instruction (&quot;answer only from the context below&quot;), the retrieved passages, and your question. The language model, here Groq running{" "}
            <code className="rounded bg-[var(--color-surface-2)] px-1 py-0.5 font-mono text-[12.5px]">
              openai/gpt-oss-120b
            </code>
            {" "}then writes an answer from that evidence alone, often saying which chunk it used.
          </p>
          <p>
            The result is an assistant that is accurate, up to date, and easy to check. Knowing each step, which is chunking, embeddings, vector search, retrieval, grounding, and generation, is the base for building reliable AI systems. The RAG Explorer above lets you watch all of it happen on your own text.
          </p>
        </Topic>

        <section className="flex flex-col gap-3" aria-label="Related AI Lab tools">
          <h3 className="text-[18px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">
            Related AI Lab tools and reading
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <RelatedLink
              href="/ai-lab/learn/how-many-chunks-should-rag-retrieve"
              title="How many chunks should RAG retrieve?"
              description="Start with about 4 chunks, then adjust the number from the answers."
            />
            <RelatedLink
              href="/ai-lab/semantic-search-playground"
              title="Semantic Search Playground"
              description="Compare keyword search with semantic retrieval, the core ranking step inside RAG."
            />
            <RelatedLink
              href="/ai-lab/embedding-visualizer"
              title="Embedding Visualizer"
              description="See how text becomes vectors before chunks can be searched semantically."
            />
            <RelatedLink
              href="/ai-lab/context-window-visualizer"
              title="Context Window Visualizer"
              description="Understand why RAG keeps prompts compact and avoids context overflow."
            />
            <RelatedLink
              href="/blog"
              title="AI engineering articles"
              description="Read related writing on RAG, search architecture, FastAPI, and production AI systems."
            />
          </div>
        </section>

        <section className="flex flex-col gap-5" aria-label="Frequently asked questions">
          <h3 className="text-[18px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">
            Frequently asked questions
          </h3>
          <dl className="flex flex-col gap-5">
            {RAG_EXPLORER_FAQ.map((item) => (
              <div key={item.question} className="flex flex-col gap-1.5">
                <dt className="text-[14.5px] font-medium text-[var(--color-foreground)]">
                  {item.question}
                </dt>
                <dd className="text-[14px] leading-relaxed text-[var(--color-secondary)]">
                  {item.answer}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </Section>
  );
}

function RelatedLink({
  href,
  title,
  description,
}: {
  href: string;
  title: string;
  description: string;
}) {
  return (
    <Link
      href={href}
      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-3 transition-colors hover:border-[var(--color-border-strong)]"
    >
      <span className="block text-[13px] font-medium text-[var(--color-foreground)]">
        {title}
      </span>
      <span className="mt-1 block text-[12px] leading-relaxed text-[var(--color-secondary)]">
        {description}
      </span>
    </Link>
  );
}

function Topic({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-[18px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">
        {title}
      </h3>
      <div className="flex flex-col gap-3 text-[14px] leading-relaxed text-[var(--color-secondary)]">
        {children}
      </div>
    </section>
  );
}
