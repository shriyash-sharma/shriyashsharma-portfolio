import Link from "next/link";
import { Section } from "@/components/layout/section";
import { SEMANTIC_SEARCH_FAQ } from "@/lib/ai-lab/semantic-search";

export function SemanticSearchSeoContent() {
  return (
    <Section
      as="article"
      className="border-t border-[var(--color-border)] pt-12"
      aria-label="Semantic search learning guide"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-10">
        <header className="flex flex-col gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-muted)]">
            Learn the concepts
          </span>
          <h2 className="text-[24px] font-medium tracking-[-0.015em] text-[var(--color-foreground)] sm:text-[28px]">
            Semantic Search Explained: Keyword Search vs Vector Search in Real AI Systems
          </h2>
          <p className="text-[14px] leading-relaxed text-[var(--color-secondary)]">
            This guide explains what semantic search is, how embeddings and cosine
            similarity work, and why retrieval quality is the foundation of reliable
            RAG systems.
          </p>
        </header>

        <Topic title="What Is Semantic Search?">
          <p>
            Semantic search finds content by meaning, not just by matching words. Traditional keyword search checks whether the same words appear in the query and the document. Semantic search turns text into vectors and compares how close they are. If two texts mean something related, they can match even when the words differ.
          </p>
          <p>
            This matters in real life. People say the same idea in many ways. A user may ask about backend API development, while the document says modern Python service architecture. Keyword-only search can miss that link. Semantic ranking can find it, because it compares ideas.
          </p>
          <p>
            For people building AI products, semantic search often turns a plain pile of documents into a useful search tool. Without it, many questions fail unless users already know the exact words used in your documents.
          </p>
        </Topic>
        <Topic title="Keyword Search vs Semantic Search">
          <p>
            Keyword search is still valuable. It is predictable, cheap, and very good for exact things such as ticket numbers, function names, product codes, and exact phrases. If the query is exact and the text uses the same words, keyword matching is hard to beat.
          </p>
          <p>
            Semantic search is stronger when users ask in normal language, rephrase ideas, or use synonyms. Instead of needing the same words, it matches the intent. This is common in real life, because customers do not write queries in the style of your documentation.
          </p>
          <p>
            The best real-world setup is often hybrid retrieval. Get candidates from both keyword and semantic search, then combine and rerank them. This keeps precision for exact terms and improves recall for matches by meaning. The playground on this page shows both side by side so you can see why they behave differently.
          </p>
        </Topic>
        <Topic title="Embeddings Explained">
          <p>
            An embedding is a list of numbers, called a vector, that stands for the meaning of text. Think of it as coordinates in a space with many dimensions, where texts with similar meaning sit closer together. The exact size and training depend on the model, but the idea is always the same: turn language into numbers so a computer can compare meaning.
          </p>
          <p>
            This is what makes semantic retrieval work. When you index, you embed each chunk of a document and store the vector. When someone searches, you embed only the query, compare it with the stored vectors, and rank the nearest ones. That is why this tool computes the dataset embeddings once in advance and only embeds your query while you use it.
          </p>
          <p>
            This also keeps costs low. The stored vectors are made once and reused, and each request only needs a small call. You avoid big model downloads and GPU needs, and you still learn the real retrieval pipeline used in modern AI systems.
          </p>
        </Topic>
        <Topic title="Cosine Similarity Explained">
          <p>
            Cosine similarity compares the angle between two vectors. Values run from about -1 to 1, but in embedding search you usually see values of 0 or higher. A higher score means the meanings are closer.
          </p>
          <p>
            Why cosine similarity and not straight-line (Euclidean) distance? In many language spaces, the direction of a vector says more than its length. Cosine looks at direction. If two embeddings point the same way, they are probably related in meaning, even if their lengths differ.
          </p>
          <p>
            In this playground, scores are turned into plain labels: very similar, strong match, related, weak match, and unrelated. This helps because raw decimals are hard to judge by themselves.
          </p>
        </Topic>
        <Topic title="Why Semantic Search Outperforms Keyword Search on Natural Language Queries">
          <p>
            Keyword search treats language as fixed. People do not. They ask broad or half-finished questions, and they often avoid your internal words. Semantic search copes better because it looks at context and intent, not just shared words.
          </p>
          <p>
            Take the query backend API development. A keyword matcher may favor rows that repeat backend and api, even when they say little about design. A semantic matcher can rank records about FastAPI, service architecture, request validation, and production reliability higher, because those ideas sit close together in vector space.
          </p>
          <p>
            This is why semantic retrieval sits behind company assistants, support automation, and RAG chat tools. The goal is not to find the text with the most shared words. The goal is to find the text that is most useful for what the user meant.
          </p>
        </Topic>
        <Topic title="Vector Search Explained for Engineers">
          <p>
            Vector search means nearest-neighbor search over embeddings. For small data, comparing cosine scores one by one is enough for learning and demos. For large data, approximate nearest-neighbor indexes cut the time and cost. The steps stay the same either way.
          </p>
          <p>
            This demo uses saved JSON vectors and ranks them in memory. That keeps it simple and easy to inspect. You can look at the records, see the scores, and understand the ranking without setting up pgvector, Qdrant, or another vector database.
          </p>
          <p>
            As a portfolio design, it is a good tradeoff: little to run, clear to learn from, and easy to deploy with a serverless frontend and a light backend.
          </p>
        </Topic>
        <Topic title="How Semantic Retrieval Connects to RAG">
          <p>
            Retrieval-Augmented Generation (RAG) depends on one skill: finding the right evidence before the AI writes. The quality of a RAG answer is often the quality of its retrieval. If retrieval brings back weak chunks, the answer will be incomplete or off-topic, however big the model is.
          </p>
          <p>
            The basic RAG flow is simple. Documents are cut into chunks and the chunk embeddings are stored. A query embedding is made, the nearest chunks are retrieved, and the model writes its answer from that context. Semantic search is the engine inside this flow.
          </p>
          <p>
            To see the whole pipeline in action, including chunking and answer writing, continue to the dedicated tool:{" "}
            <Link
              href="/ai-lab/rag-explorer"
              className="font-medium text-[var(--color-foreground)] underline-offset-4 hover:underline"
            >
              Try RAG Explorer
            </Link>
            .
          </p>
        </Topic>
        <Topic title="Cost-Efficient Semantic Search Architecture">
          <p>
            Many teams think semantic search needs costly infrastructure. In practice, your design choices decide the cost. This tool keeps running costs small by making the dataset vectors once and reusing them. During a request, only the query is embedded.
          </p>
          <p>
            That means no local model downloads, no GPU machines, and no vector database for a small learning dataset. You still see the real retrieval steps: embedding, similarity, ranking, and reading the scores.
          </p>
          <p>
            For a portfolio demo, this pattern is a good fit. It shows AI engineering skill while staying easy to host on common services such as Vercel for the web app and Render for services.
          </p>
        </Topic>
        <Topic title="When to Use Keyword Search, Semantic Search, or Hybrid Retrieval">
          <p>
            Use keyword search when exact matches matter and the terms stay the same: IDs, error codes, class names, and strict field lookups. Use semantic search when users ask in general terms and the wording varies. Use hybrid retrieval when you need both precision and recall across different kinds of queries.
          </p>
          <p>
            In real products, what people want changes by user and situation. A support team may paste exact logs, while customers ask broad questions. Hybrid retrieval serves both without forcing one method to handle everything.
          </p>
          <p>
            The right choice comes from testing. Measure relevance, look at the misses, and track what users do next. Retrieval design is not a one-time decision. It is a loop you keep improving.
          </p>
        </Topic>
        <Topic title="Operational Considerations for Production Semantic Search">
          <p>
            Reliable semantic search needs safety limits: request limits, query size limits, monitoring, and a fallback when a provider API is down. Even learning tools should show these basics.
          </p>
          <p>
            You also need to manage your data over time. If the source content changes, you must regenerate the embeddings. Keep versions of your dataset, record which model you used, and check that the vector sizes match between indexing and querying.
          </p>
          <p>
            Finally, treat retrieval quality as a product number. Collect failed queries, try different chunking choices, and tune top-k. Better retrieval is often the cheapest way to improve AI answer quality.
          </p>
        </Topic>
        <Topic title="Why This Playground Is Useful for Interviews and Portfolio Demos">
          <p>
            Interviewers often ask whether someone understands AI systems beyond calling an API. A semantic search playground answers that directly. It shows how retrieval works, how ranking works, the limits of the design, and cost-aware choices.
          </p>
          <p>
            The side-by-side view of keyword and semantic results makes the tradeoffs clear in seconds. The pipeline diagrams connect each step to the idea behind it. The guide section adds crawlable depth and schema markup so people can find the page.
          </p>
          <p>
            Together, these show engineering maturity: not just building features, but picking a design that balances correctness, speed, upkeep, and cost.
          </p>
        </Topic>

        <section className="flex flex-col gap-5" aria-label="Frequently asked questions">
          <h3 className="text-[18px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">
            Frequently asked questions
          </h3>
          <dl className="flex flex-col gap-5">
            {SEMANTIC_SEARCH_FAQ.map((item) => (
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

        <section className="flex flex-col gap-3">
          <h3 className="text-[18px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">
            Key takeaways
          </h3>
          <ul className="list-disc pl-5 text-[14px] leading-relaxed text-[var(--color-secondary)]">
            <li>Semantic search finds content by meaning, not only by shared words.</li>
            <li>Embeddings turn text into vectors that keep the meaning close together.</li>
            <li>Cosine similarity ranks how closely a query and a document match in meaning.</li>
            <li>Hybrid retrieval often combines keyword precision with semantic recall.</li>
            <li>RAG answer quality depends on retrieval quality.</li>
            <li>Precomputed vectors plus query-only embedding is a low-cost design.</li>
          </ul>
        </section>

        <section className="flex flex-col gap-3" aria-label="Related AI Lab tools">
          <h3 className="text-[18px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">
            Related AI Lab tools and reading
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <RelatedLink
              href="/ai-lab/embedding-visualizer"
              title="Embedding Visualizer"
              description="Explore the vector-space intuition behind semantic search."
            />
            <RelatedLink
              href="/ai-lab/rag-explorer"
              title="RAG Explorer"
              description="Follow semantic retrieval into full retrieval-augmented generation."
            />
            <RelatedLink
              href="/ai-lab/context-window-visualizer"
              title="Context Window Visualizer"
              description="See why retrieval selects compact evidence instead of stuffing prompts."
            />
            <RelatedLink
              href="/blog"
              title="AI engineering articles"
              description="Read related articles on embeddings, RAG, FastAPI, and AI architecture."
            />
          </div>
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
