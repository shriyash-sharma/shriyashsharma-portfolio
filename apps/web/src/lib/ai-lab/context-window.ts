export type ContextModel = {
  id: string;
  name: string;
  contextWindow: number;
  bestFor: string;
};

/**
 * Context window sizes by tier, smallest first. Small windows are included on
 * purpose: they are where truncation actually happens with a normal document,
 * so visitors can see it. As of late 2026 the flagship models from the largest
 * providers offer about 1M tokens.
 */
export const CONTEXT_WINDOW_MODELS: ContextModel[] = [
  {
    id: "small-8k",
    name: "Small model · 8K",
    contextWindow: 8_192,
    bestFor: "On-device and low-cost self-hosted models",
  },
  {
    id: "open-32k",
    name: "Open model · 32K",
    contextWindow: 32_768,
    bestFor: "Typical self-hosted open-weight models",
  },
  {
    id: "classic-128k",
    name: "2024 flagship · 128K",
    contextWindow: 128_000,
    bestFor: "The previous generation, e.g. GPT-4o",
  },
  {
    id: "flagship-1m",
    name: "Current flagship · 1M",
    contextWindow: 1_000_000,
    bestFor: "Today's top models from the largest AI providers",
  },
];

export const CONTEXT_WINDOW_FAQ = [
  {
    question: "What is a context window?",
    answer:
      "A context window is the maximum number of tokens an LLM can consider in one request. It includes system prompts, user input, retrieved context, chat history, and tool output. Anything beyond this limit is not visible to the model.",
  },
  {
    question: "What happens when a context window is exceeded?",
    answer:
      "When the prompt exceeds the model limit, content is truncated. Usually the oldest or tail content is dropped depending on the orchestration strategy. The model then answers using only the visible portion, which can reduce accuracy.",
  },
  {
    question: "How are tokens calculated?",
    answer:
      "Tokens are subword units, not words or characters. Different tokenizers split text differently. A common rough estimate in English is around 1 token per 4 characters, but exact counts depend on model-specific tokenization.",
  },
  {
    question: "Why does RAG help with large documents?",
    answer:
      "RAG avoids sending an entire large document to the model. It chunks and indexes source content, retrieves only the most relevant passages for a query, and sends those smaller excerpts. This preserves context budget while improving grounding.",
  },
  {
    question: "Can context windows replace RAG?",
    answer:
      "Larger context windows reduce truncation risk but do not replace retrieval architecture. Very large prompts are expensive, slower, and still include irrelevant text. RAG keeps prompts focused, cheaper, and better grounded in specific evidence.",
  },
] as const;

export const CONTEXT_WINDOW_SAMPLE_TEXT = `Modern AI assistants are constrained by a finite context window. This is the total number of tokens a model can see in a single request, including system instructions, user input, retrieved context, memory, and output budget. Teams often assume a larger window means they can skip retrieval design, but the economics and reliability story is more nuanced.

In production, long prompts can become expensive quickly. If a workflow repeatedly sends large documents, token spend grows linearly with each turn. Latency also increases because the model must process more input before generation starts. As prompts grow, irrelevant context can distract generation, reducing answer quality even when truncation does not occur.

This is where retrieval-augmented generation helps. Instead of stuffing whole documents into the prompt, the system chunks source content, embeds chunks into vector space, retrieves only the most relevant passages, and builds a focused prompt around them. The context window is used for high-signal evidence rather than low-value noise.

Context budgeting is therefore a systems design problem, not just a model selection problem. Engineers need to reserve room for: system rules, tool instructions, conversation memory, retrieved chunks, and expected answer length. If any component dominates the budget, the model may lose essential details.

A robust architecture measures token usage continuously, visualizes utilization by model, simulates truncation scenarios, and enforces safety limits before requests are sent. This makes behavior predictable, costs easier to manage, and responses more reliable under real workloads.`;

/** The fact hidden at the very end of the long sample. */
export const CONTEXT_WINDOW_KEY_FACT =
  "KEY FACT: Customers can request a full refund within 45 days of purchase.";

const LONG_SAMPLE_SECTIONS = [
  "Onboarding",
  "Accounts and access",
  "Billing basics",
  "Invoices",
  "Teams and roles",
  "Notifications",
  "Integrations",
  "Data export",
  "Security",
  "Uptime and support",
  "Mobile app",
  "Reporting",
  "API usage",
  "Usage limits",
  "Storage",
  "Audit logs",
  "Sandbox accounts",
  "Plan changes",
  "Cancellations",
  "Localization",
  "Accessibility",
  "Partner program",
  "Status page",
];

/**
 * A long help-centre style document (~10,000 tokens) whose key fact sits at
 * the very end, so small context windows cut it off. Built from the short
 * sample so it stays readable; `maxChars` keeps it under the input limit.
 */
export function buildLongContextSample(maxChars: number): string {
  const body = LONG_SAMPLE_SECTIONS.map(
    (title, index) =>
      `## Section ${index + 1}: ${title}\n\n${CONTEXT_WINDOW_SAMPLE_TEXT}`
  ).join("\n\n");
  const ending = `\n\n## Section ${LONG_SAMPLE_SECTIONS.length + 1}: Refund policy\n\n${CONTEXT_WINDOW_KEY_FACT}`;
  const room = Math.max(0, maxChars - ending.length);
  const trimmedBody =
    body.length > room ? body.slice(0, body.lastIndexOf("\n\n## ", room)) : body;
  return `${trimmedBody}${ending}`;
}
