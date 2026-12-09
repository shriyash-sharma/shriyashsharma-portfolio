import type { LucideIcon } from "lucide-react";
import {
  Boxes,
  Brain,
  Layers,
  Network,
  Search,
  SlidersHorizontal,
  Workflow,
} from "lucide-react";

/**
 * Config-driven AI Lab tool registry.
 *
 * The AI Lab landing page renders entirely from this array. Adding a new tool
 * is a config change here (plus its own route) — the landing page never needs
 * to be redesigned. Tools marked `coming-soon` render as disabled cards so the
 * roadmap is visible without a live route.
 *
 * Available tools are listed in the suggested learning order (`step`): each
 * one builds on the previous, ending with the full RAG pipeline.
 */

export type AiLabToolStatus = "available" | "coming-soon";

export type AiLabTool = {
  slug: string;
  title: string;
  /** Short tagline shown under the title. */
  tagline: string;
  description: string;
  href?: string;
  status: AiLabToolStatus;
  icon: LucideIcon;
  /** Concept tags rendered as chips and reused for SEO keywords. */
  tags: string[];
  /** Position in the suggested learning path (available tools only). */
  step?: number;
  /** One line: what a visitor will understand after using the tool. */
  learn?: string;
};

export const aiLabTools: AiLabTool[] = [
  {
    slug: "embedding-visualizer",
    title: "Embedding Visualizer",
    tagline: "See how AI turns words into points on a map",
    description:
      "AI stores the meaning of words as numbers. Here those numbers become dots on a map, so you can see which words the AI thinks are alike.",
    href: "/ai-lab/embedding-visualizer",
    status: "available",
    icon: Boxes,
    tags: ["Embeddings", "Meaning as numbers"],
    step: 1,
    learn: "How AI turns words into numbers, and why similar meanings land close together.",
  },
  {
    slug: "semantic-search-playground",
    title: "Semantic Search Playground",
    tagline: "Search by exact words vs search by meaning",
    description:
      "Type a question and run two searches on the same documents: one that matches your exact words, and one that matches what you mean.",
    href: "/ai-lab/semantic-search-playground",
    status: "available",
    icon: Network,
    tags: ["Semantic search", "Keyword search"],
    step: 2,
    learn: "Why searching by meaning finds answers that exact-word search misses.",
  },
  {
    slug: "context-window-visualizer",
    title: "Context Window Visualizer",
    tagline: "See how much text an AI can read at once",
    description:
      "Every AI model has a reading limit. Paste some text and see how much of it fits, and what gets cut off when it doesn't.",
    href: "/ai-lab/context-window-visualizer",
    status: "available",
    icon: Layers,
    tags: ["Context window", "Tokens"],
    step: 3,
    learn: "What happens when a document is too big for the AI to read, and why RAG exists.",
  },
  {
    slug: "rag-explorer",
    title: "RAG Explorer",
    tagline: "Watch an AI look things up before it answers",
    description:
      "Give it a document and a question. Then follow each step: the text is cut into pieces, the best pieces are found, and the AI answers from them.",
    href: "/ai-lab/rag-explorer",
    status: "available",
    icon: Workflow,
    tags: ["RAG", "Chunking", "Search", "Answers with sources"],
    step: 4,
    learn: "How it all fits together: from your document to an answer that shows its sources.",
  },
  {
    slug: "prompt-engineering-lab",
    title: "Prompt Engineering Lab",
    tagline: "Compare prompts side by side",
    description:
      "Try five versions of the same prompt and see how each small change affects the answer.",
    status: "available",
    icon: SlidersHorizontal,
    tags: ["Prompts", "Examples"],
    href: "/ai-lab/prompt-engineering-lab",
    step: 6,
    learn: "What a role, an example, a set layout or time to think does to an AI's answer.",
  },
  {
    slug: "vector-search-explorer",
    title: "Vector Search Explorer",
    tagline: "See how search picks the best matches",
    description:
      "Score documents against a question, change how many results you get, and see why fast search can miss one.",
    status: "available",
    icon: Search,
    tags: ["Vector search", "Top results"],
    href: "/ai-lab/vector-search-explorer",
    step: 5,
    learn: "How vector search picks results, and why the fast version can miss one.",
  },
  {
    slug: "ai-agent-simulator",
    title: "AI Agent Simulator",
    tagline: "Watch an agent use tools step by step",
    description:
      "Follow an AI agent as it plans, uses tools, hits an error and still gets to an answer.",
    status: "available",
    icon: Brain,
    tags: ["Agents", "Tools"],
    href: "/ai-lab/ai-agent-simulator",
    step: 7,
    learn: "How an AI agent uses tools, and what it does when one fails.",
  },
];

export const RAG_EXPLORER_KEYWORDS = [
  "What is RAG",
  "Retrieval Augmented Generation",
  "Embeddings",
  "Vector Search",
  "Semantic Search",
  "Chunking",
  "AI Retrieval Systems",
  "AI Architecture",
  "RAG Tutorial",
  "RAG Explained",
];

export const CONTEXT_WINDOW_VISUALIZER_KEYWORDS = [
  "Context Window Explained",
  "What is a Context Window",
  "LLM Context Window",
  "Token Limits Explained",
  "Why AI Forgets Information",
  "How RAG Solves Context Limits",
  "Context Window Visualizer",
  "LLM Token Budget",
  "Prompt Token Usage",
  "Context Truncation",
];

export const EMBEDDING_VISUALIZER_KEYWORDS = [
  "What Are Embeddings",
  "Embeddings Explained",
  "Vector Embeddings",
  "Embedding Visualization",
  "Semantic Similarity",
  "How Embeddings Work",
  "Embeddings in RAG",
  "Vector Search Explained",
  "Embedding Visualizer",
  "Semantic Search",
];

export const SEMANTIC_SEARCH_KEYWORDS = [
  "Semantic Search Explained",
  "What Is Semantic Search",
  "Vector Search Explained",
  "Keyword Search vs Semantic Search",
  "Embeddings Explained",
  "How RAG Retrieval Works",
  "Cosine Similarity Explained",
  "Semantic Retrieval",
  "AI Search Architecture",
  "RAG Retrieval",
];

export function getAiLabTool(slug: string): AiLabTool | undefined {
  return aiLabTools.find((tool) => tool.slug === slug);
}
