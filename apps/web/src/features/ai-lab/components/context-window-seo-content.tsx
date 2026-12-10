import Link from "next/link";
import { Section } from "@/components/layout/section";
import { CONTEXT_WINDOW_FAQ } from "@/lib/ai-lab/context-window";

export function ContextWindowSeoContent() {
  return (
    <Section
      as="article"
      className="border-t border-[var(--color-border)] pt-12"
      aria-label="Learn about context windows"
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-10">
        <header className="flex flex-col gap-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--color-muted)]">
            Learn the concepts
          </span>
          <h2 className="text-[24px] font-medium tracking-[-0.015em] text-[var(--color-foreground)] sm:text-[28px]">
            Context Window Explained: Token Limits, Truncation, and Why RAG Matters
          </h2>
          <p className="text-[14px] leading-relaxed text-[var(--color-secondary)]">
            This guide explains what a context window is, why token limits
            create real engineering constraints, and how retrieval architecture
            helps AI systems remain reliable at scale.
          </p>
        </header>

        <Topic title="What Is a Context Window in an LLM?">
          <p>
            A context window is the most text an LLM can handle in a single request. Many teams miss one detail: this budget covers everything. That includes system instructions, the user prompt, chat history, tool output, retrieved documents, and the space kept for the answer. The model does not get unlimited memory. It gets a fixed token budget that you must split up with care.
          </p>
          <p>
            In practice, planning your tokens matters as much as choosing a model. You can pick a powerful model, but if the prompt does not fit inside its token limit, important context can be dropped. That is why LLM engineers treat the context window as a design limit, not a minor detail.
          </p>
          <p>
            This is also why phrases like &quot;LLM context window&quot; and &quot;token limits explained&quot; come up so often. Systems can fail quietly when the budget is exceeded. The model may still reply smoothly, but it answers from incomplete evidence because part of the prompt never reached it.
          </p>
        </Topic>
        <Topic title="How Token Limits Work in Real Prompts">
          <p>
            Most people think in characters or words, but models count and limit by tokens. A token is a piece of a word, so it is not one token per word. Normal English text is about one token per four characters, but the exact count depends on the tokenizer and the language. Numbers, code, URLs, and mixed symbols can use many more tokens.
          </p>
          <p>
            Say your model has a 128K context window. You give 10K to system instructions, 20K to chat history, and 30K to retrieved context. That is 60K used before the model writes anything. If you also keep 4K for the output, the room left for the current user turn is smaller than you might expect. This is why token planning should be visible in your tools.
          </p>
          <p>
            A context window is not only about whether text fits. It is also about signal versus noise. Even when text fits, sending too much unrelated context can lower answer quality, because the model has more distractions to sort through.
          </p>
        </Topic>
        <Topic title="Why AI Forgets Information">
          <p>
            A common complaint is &quot;the model forgot what I gave it.&quot; Often this is not random forgetting. It is truncation. If all the prompt material adds up to more than the window, part of it is left out. Depending on the setup, the dropped part may be old chat turns, early system text, or the end of a document.
          </p>
          <p>
            This makes behavior fragile. A user shares an important detail and keeps chatting. Several turns later, that detail can fall out of the visible context, even though the chat screen still shows it. From the model&apos;s side, the detail is gone. This gap between what the screen shows and what the model remembers is a core reliability problem.
          </p>
          <p>
            Good systems make this risk visible. They track token growth, shorten low-value history, and prefer retrieval to stuffing in more text. Context windows are large today, but they are still finite, and a finite budget needs a clear policy.
          </p>
        </Topic>
        <Topic title="What Happens When a Context Window Is Exceeded?">
          <p>
            When a prompt goes over the limit, one of three things usually happens. The provider may reject the request. The platform may cut the content before sending it to the model. Or your own code may trim the content to fit. Only the visible tokens are processed. Hidden tokens have no effect on what the model does.
          </p>
          <p>
            Truncation is especially risky for long technical documents, legal text, and support logs, where key rules appear late. If those parts fall outside the window, the model may give a believable but incomplete answer. This is one reason people ask &quot;can context windows replace RAG?&quot; The short answer is no.
          </p>
          <p>
            Larger windows mean fewer hard failures, but they do not fix the choice of what to send. Even with huge limits, sending everything on every turn is costly and noisy. Retrieval still matters because it picks what is relevant right now.
          </p>
        </Topic>
        <Topic title="How RAG Solves Context Limits">
          <p>
            Retrieval-Augmented Generation (RAG) changes the problem. Instead of pushing whole document sets into each request, RAG cuts content into chunks, embeds them, and stores them for fast similarity search. When someone asks a question, the system fetches only the most useful chunks and builds a short prompt around them.
          </p>
          <p>
            This gives three benefits. Token use stays predictable. Answers are better grounded because there is less noise. And it costs less at scale, because each request sends only a small slice of context. In short, RAG turns the context window from a fragile bottleneck into a setting you can manage.
          </p>
          <p>
            The workflow is simple but strong: a large source document, chunking, embeddings, retrieval, focused context, then generation. To see it in action, use the dedicated RAG tool:{" "}
            <Link
              href="/ai-lab/rag-explorer"
              className="font-medium text-[var(--color-foreground)] underline-offset-4 hover:underline"
            >
              Try the RAG Explorer
            </Link>
            .
          </p>
        </Topic>
        <Topic title="Context Window Strategy for Production Teams">
          <p>
            Strong AI products treat context as a budget. They set aside space on purpose for system rules, the user&apos;s request, retrieved evidence, and the length of the answer. They also measure token use on each request, so engineers can spot prompt bloat early.
          </p>
          <p>
            A practical setup includes prompt templates with known token sizes, limits on retrieval by query type, history that is shortened as needed, and hard safety checks before calling the model. These controls lower cost swings and the risk of hallucination, and keep performance steady under heavy traffic.
          </p>
          <p>
            Most of all, teams should run regular &quot;context drills.&quot; Try oversized documents and check that the system keeps the critical facts. Seeing the limits, as in this tool, builds intuition faster than abstract documents.
          </p>
        </Topic>

        <section className="flex flex-col gap-5" aria-label="Frequently asked questions">
          <h3 className="text-[18px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">
            Frequently asked questions
          </h3>
          <dl className="flex flex-col gap-5">
            {CONTEXT_WINDOW_FAQ.map((item) => (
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
            <li>Context windows are finite and include every part of the prompt.</li>
            <li>Token limits affect quality, speed, and cost at the same time.</li>
            <li>Truncation can quietly remove crucial evidence.</li>
            <li>RAG keeps prompts short by selecting only relevant chunks.</li>
            <li>Reliable AI systems measure and show their token budgets all the time.</li>
          </ul>
        </section>

        <section className="flex flex-col gap-3" aria-label="Related AI Lab tools">
          <h3 className="text-[18px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">
            Related AI Lab tools and reading
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <RelatedLink
              href="/ai-lab/rag-explorer"
              title="RAG Explorer"
              description="See how retrieval keeps prompts compact by selecting only relevant chunks."
            />
            <RelatedLink
              href="/ai-lab/semantic-search-playground"
              title="Semantic Search Playground"
              description="Compare exact matching with semantic retrieval before context assembly."
            />
            <RelatedLink
              href="/ai-lab/embedding-visualizer"
              title="Embedding Visualizer"
              description="Learn how embedding vectors make high-signal retrieval possible."
            />
            <RelatedLink
              href="/architecture"
              title="Architecture notes"
              description="Read deeper system design notes on AI, APIs, and content pipelines."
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
