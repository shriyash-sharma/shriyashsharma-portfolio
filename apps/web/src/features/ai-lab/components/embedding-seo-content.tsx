import Link from "next/link";
import { Section } from "@/components/layout/section";
import { EMBEDDING_VISUALIZER_FAQ } from "@/lib/ai-lab/embedding-visualizer";

export function EmbeddingSeoContent() {
  return (
    <Section
      as="article"
      className="border-t border-[var(--color-border)] pt-12"
      aria-label="Learn about embeddings and vector search"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-10">
        <header className="flex flex-col gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-muted)]">
            Learn the concepts
          </span>
          <h2 className="text-[24px] font-medium tracking-[-0.015em] text-[var(--color-foreground)] sm:text-[28px]">
            Embeddings Explained: Vector Representations, Semantic Similarity,
            and RAG Retrieval
          </h2>
          <p className="text-[14px] leading-relaxed text-[var(--color-secondary)]">
            This guide explains what embeddings are, how semantic similarity
            works, why related concepts cluster in vector space, and how
            embedding-based retrieval powers modern RAG and semantic search
            systems.
          </p>
        </header>

        <Topic title="What Are Embeddings?">
          <p>
            An embedding is a list of numbers, called a vector, that stands for the meaning of a piece of text. You give a word, a sentence, or a document to an embedding model. It returns a list of a fixed length, often hundreds or thousands of numbers. One number alone means little. Together, the numbers capture the meaning the model learned from a huge amount of text.
          </p>
          <p>
            The main idea is simple: texts with similar meaning get nearby points in space. A sentence about dogs sits closer to a sentence about cats than to a sentence about PostgreSQL. This is why embeddings are useful for search, grouping, recommendations, and retrieval in AI systems.
          </p>
          <p>
            If you are new to this, think of embeddings as coordinates on a map of meaning. Old-style search looks for the same words. Embedding search looks for the same idea. That move from spelling to meaning is one of the biggest changes in modern AI engineering.
          </p>
        </Topic>
        <Topic title="How Embeddings Work Under the Hood">
          <p>
            Embedding models are neural networks trained on lots of text. During training the model sees billions of examples and learns to place related text close together. It can learn this by guessing nearby words, by telling good matches from bad ones, or by lining up sentences in different languages that say the same thing.
          </p>
          <p>
            After training, the model stays fixed. You send in new text and get a vector back. The vector length is always the same, however long the text is, but very long documents are usually cut into chunks first. Common sizes are 384, 768, and 1,536 numbers, depending on the model.
          </p>
          <p>
            In a real system, the steps usually go like this. Text is cleaned and, if needed, cut into chunks. The embedding model turns each chunk into a vector, and the vectors go into a vector index. When a user asks a question, the question is embedded with the same model, and a nearest-neighbor search finds the closest stored vectors. Using the same model for both steps is very important.
          </p>
        </Topic>
        <Topic title="Semantic Similarity: Measuring Meaning in Vector Space">
          <p>
            Once text is embedded, you need a way to compare two vectors. The most common method is cosine similarity. It measures the angle between two vectors. A score near 1.0 means they point the same way and are very similar. A score near 0 means they have little in common. Euclidean distance, which is the straight-line distance, is also used.
          </p>
          <p>
            Similar meaning is not the same as shared words. Take the query &quot;automobile maintenance&quot; and two documents: one says &quot;car repair schedules&quot; and the other says &quot;database replication lag.&quot; Keyword search may miss the first one because it never says automobile. Semantic search with embeddings can still rank it high, because the ideas match.
          </p>
          <p>
            In the Embedding Visualizer above, similarity is shown on a hand-made 2D map. Real systems use many more dimensions, but the idea is the same: close vectors mean related meaning. Compare Dog and Cat and the similarity is high. Compare Dog and PostgreSQL and it drops sharply. That is the behavior you want in retrieval.
          </p>
        </Topic>
        <Topic title="Why Related Concepts Cluster Together">
          <p>
            Clusters, or groups, appear on their own in a good embedding model. During training, the model sees that some words show up in similar places. Animals appear in pet-care articles, nature films, and vet advice. Database tools appear in backend guides and data engineering blogs. The model turns these patterns into neighborhoods in vector space.
          </p>
          <p>
            On the interactive map you can see five clear clusters: animals, vehicles, technology tools, AI concepts, and business software terms. Inside each cluster, the neighbors make sense. Dog is close to Cat, Wolf, and Fox. FastAPI sits near Next.js, Docker, and Redis. RAG sits near Embeddings, Semantic Search, and Vector Database. Nobody drew these groups by hand. They show how semantic models organize knowledge.
          </p>
          <p>
            Clusters also show where things can go wrong. If a model is weak for a topic, such as legal text, medical terms, or private abbreviations, the clusters blur and search results get worse. Teams often check the neighbors of a few real queries before they commit to a production index.
          </p>
        </Topic>
        <Topic title="Embedding Visualization: Making High Dimensions Intuitive">
          <p>
            People cannot picture a 1,536-dimensional space. So visualization tools squash vectors down to two or three dimensions, using methods such as PCA, t-SNE, or UMAP. Some detail is lost, but the big picture stays: clusters, outliers, and the borders between topics.
          </p>
          <p>
            An embedding visualization is a teaching tool, not an exact map of how production search works. Distances in 2D are rough. What matters is the pattern. When animals, vehicles, and databases sit in separate areas, people learn faster than from abstract documents.
          </p>
          <p>
            A good workflow pairs the plot with a table of nearest neighbors and similarity scores. The plot gives the &quot;aha&quot; moment. The table lets you check the behavior. Together they help engineers explain retrieval to people who do not work with vectors every day.
          </p>
        </Topic>
        <Topic title="Keyword Search vs. Semantic Search">
          <p>
            Keyword search stores the words in each document and matches them to the query using rules such as TF-IDF or BM25, often with an inverted index. It is fast and predictable, and it works well when users know the exact words. It struggles with rephrased questions, synonyms, and other languages.
          </p>
          <p>
            Semantic search replaces or adds to keyword matching with vector retrieval. The query is embedded, compared with document embeddings, and ranked by similarity. So a query like &quot;how do I speed up API responses&quot; can find pages about caching, database indexes, and CDN settings, even if those words are not in the query.
          </p>
          <p>
            Most real systems combine both, which is called hybrid retrieval: keywords for precision and meaning for coverage. The Embedding Visualizer focuses on the meaning side, so you can see why vector search finds ideas, not just words. For a live comparison of keyword and semantic search, try the{" "}
            <Link
              href="/ai-lab/semantic-search-playground"
              className="font-medium text-[var(--color-foreground)] underline-offset-4 hover:underline"
            >
              Semantic Search Playground
            </Link>
            .
          </p>
        </Topic>
        <Topic title="Vector Search Explained">
          <p>
            Vector search means finding the nearest vectors in embedding space. For a small set of data, you can compare the query vector with every stored vector and sort the scores. For a large set, teams use approximate nearest-neighbor (ANN) indexes such as HNSW, IVF, or product quantization. These run inside tools like pgvector, Qdrant, Pinecone, or managed cloud services.
          </p>
          <p>
            A vector search system has four parts: making embeddings, storing vectors, keeping the index up to date, and fetching the top-k results at query time. Tuning means balancing index settings, embedding speed, memory use, and the tradeoff between recall and latency. A fast index that misses good matches can be worse than a slower one that finds them.
          </p>
          <p>
            Vector search is not magic. It returns text that is statistically similar, and that text can still be wrong or out of date. So retrieval is only one layer of a full AI system. Ranking, filters, freshness checks, and the language model all shape what the user finally sees.
          </p>
        </Topic>
        <Topic title="Embeddings in RAG: The Retrieval Foundation">
          <p>
            Retrieval-Augmented Generation (RAG) mixes search with a language model. Instead of asking an LLM to answer from memory, RAG first finds the right source chunks and puts them in the prompt as evidence. Embeddings connect the user&apos;s question to your documents.
          </p>
          <p>
            A normal RAG setup has two flows. When you add documents: load them, split them into chunks, embed each chunk, and store the vectors with details such as the source URL, section, and date. When someone asks a question: embed the question, retrieve the top-k chunks, build a prompt from them, and generate an answer with citations. If retrieval fails, the answer quality falls, and no clever prompt fully fixes missing evidence.
          </p>
          <p>
            This is why embeddings matter in practice. They decide what the model gets to read. Weak embeddings bring the wrong chunks, which raises the risk of hallucination and lowers trust. Strong embeddings keep prompts focused, save tokens, and keep answers faithful to the sources.
          </p>
          <p>
            To walk through the whole RAG pipeline step by step, including chunking, retrieval, prompt building, and answer generation, open the{" "}
            <Link
              href="/ai-lab/rag-explorer"
              className="font-medium text-[var(--color-foreground)] underline-offset-4 hover:underline"
            >
              RAG Explorer
            </Link>
            .
          </p>
        </Topic>
        <Topic title="Practical Guidance for Engineering Teams">
          <p>
            When you build with embeddings, start with test questions that look like real user queries. Measure recall@k on question and document pairs that are labeled, before you tune any infrastructure. A smaller model that fits your topic can beat a bigger general model.
          </p>
          <p>
            Chunking and embedding quality go together. Chunks that are too big blur the meaning. Chunks that are too small lose context. Many teams use chunks of 300 to 800 tokens with a little overlap, and store details so they can filter by product, language, or who is allowed to see them.
          </p>
          <p>
            Watch for drift. If your product words change, for example new feature names or rebrands, the neighborhoods shift. Plan to re-embed from time to time, or fall back to keyword search when confidence is low. Track similarity scores, how often searches return nothing, and feedback from people on the passages shown.
          </p>
          <p>
            Finally, be clear with others. Embeddings capture statistical meaning, not guaranteed truth. Retrieval picks likely evidence, and the LLM still needs guardrails, citation formats, and policy filters. Knowing how vector space works helps teams set realistic expectations and plan for failures.
          </p>
        </Topic>

        <section
          className="flex flex-col gap-5"
          aria-label="Frequently asked questions"
        >
          <h3 className="text-[18px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">
            Frequently asked questions
          </h3>
          <dl className="flex flex-col gap-5">
            {EMBEDDING_VISUALIZER_FAQ.map((item) => (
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
            <li>Embeddings turn text into vectors that capture meaning.</li>
            <li>Semantic similarity measures how close ideas are, not how much spelling matches.</li>
            <li>Related ideas cluster in vector space: animals near animals, tools near tools.</li>
            <li>Vector search finds meaning, and keyword search finds exact words.</li>
            <li>RAG relies on embeddings to fetch the right evidence before the LLM writes an answer.</li>
            <li>2D maps are teaching tools. Real systems use many more dimensions.</li>
          </ul>
        </section>

        <section className="flex flex-col gap-3" aria-label="Related AI Lab tools">
          <h3 className="text-[18px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">
            Related AI Lab tools and reading
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <RelatedLink
              href="/ai-lab"
              title="AI Lab"
              description="Browse all interactive experiments for RAG, embeddings, and vector search."
            />
            <RelatedLink
              href="/ai-lab/semantic-search-playground"
              title="Semantic Search Playground"
              description="Use embeddings in a keyword-vs-semantic retrieval comparison."
            />
            <RelatedLink
              href="/ai-lab/rag-explorer"
              title="RAG Explorer"
              description="See how embedding retrieval feeds grounded generation."
            />
            <RelatedLink
              href="/ai-lab/context-window-visualizer"
              title="Context Window Visualizer"
              description="Learn why retrieved chunks must fit into finite model context."
            />
            <RelatedLink
              href="/blog"
              title="AI engineering articles"
              description="Continue with related writing on search, RAG, and production systems."
            />
            <RelatedLink
              href="/architecture"
              title="Architecture notes"
              description="Read system design notes on APIs, retrieval pipelines, and AI platforms."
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
