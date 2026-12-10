/**
 * Static learning pages that live under /ai-lab: plain-language explainers,
 * the glossary and the "Building with Claude" concept guides.
 * One list feeds the hub links, the sitemap and the cross-links on each page.
 */

export type LearnPageGroup = "explainer" | "claude" | "reference";

export type LearnPage = {
  path: string;
  /** Full page title, used for <title> and the h1 base. */
  title: string;
  /** Short label for cards and link lists. */
  shortTitle: string;
  description: string;
  group: LearnPageGroup;
  publishedAt: string;
};

const PUBLISHED_AT = "2026-12-09";

export const LEARN_INDEX_PATH = "/ai-lab/learn";
export const CLAUDE_HUB_PATH = "/ai-lab/building-with-claude";
export const GLOSSARY_PATH = "/ai-lab/glossary";

export const EXPLAINER_PAGES: LearnPage[] = [
  {
    path: "/ai-lab/learn/what-are-embeddings",
    title: "What Are Embeddings? A Simple Explanation",
    shortTitle: "What are embeddings?",
    description:
      "Embeddings turn text into lists of numbers so a computer can tell which pieces of text mean similar things. Here is how they work, in plain words.",
    group: "explainer",
    publishedAt: PUBLISHED_AT,
  },
  {
    path: "/ai-lab/learn/cosine-similarity-explained",
    title: "Cosine Similarity Explained Simply",
    shortTitle: "Cosine similarity explained",
    description:
      "Cosine similarity is a score that says how closely two embeddings point the same way. Drag two arrows and watch the score change.",
    group: "explainer",
    publishedAt: PUBLISHED_AT,
  },
  {
    path: "/ai-lab/learn/what-is-chunking",
    title: "What Is Chunking in RAG?",
    shortTitle: "What is chunking in RAG?",
    description:
      "Chunking means cutting long documents into small pieces before search. See how chunk size and overlap change what the AI gets to read.",
    group: "explainer",
    publishedAt: PUBLISHED_AT,
  },
  {
    path: "/ai-lab/learn/how-many-chunks-should-rag-retrieve",
    title: "How Many Chunks Should RAG Retrieve?",
    shortTitle: "How many chunks should RAG retrieve?",
    description:
      "Start with about 4 chunks, then adjust from the answers. Here is what chunks and retrieve mean, and how to test the number.",
    group: "explainer",
    publishedAt: PUBLISHED_AT,
  },
  {
    path: "/ai-lab/learn/keyword-vs-semantic-search",
    title: "Keyword Search vs Semantic Search",
    shortTitle: "Keyword vs semantic search",
    description:
      "Keyword search matches words. Semantic search matches meaning. Here is when each one wins, with small examples you can follow.",
    group: "explainer",
    publishedAt: PUBLISHED_AT,
  },
  {
    path: "/ai-lab/learn/context-window-vs-rag",
    title: "Context Window vs RAG: Which Do You Need?",
    shortTitle: "Context window vs RAG",
    description:
      "A big context window lets you paste a lot of text. RAG picks only the parts that matter. Here is how to choose, in plain language.",
    group: "explainer",
    publishedAt: PUBLISHED_AT,
  },
];

export const CLAUDE_PAGES: LearnPage[] = [
  {
    path: "/ai-lab/building-with-claude/multi-agent-patterns",
    title: "Multi-Agent Patterns, Explained With Diagrams",
    shortTitle: "Agents and multi-agent patterns",
    description:
      "How AI agents work, and the common ways to make several of them work together. Pick a pattern and see the diagram.",
    group: "claude",
    publishedAt: PUBLISHED_AT,
  },
  {
    path: "/ai-lab/building-with-claude/claude-code-setup",
    title: "Claude Code Setup: CLAUDE.md, Hooks and Permissions",
    shortTitle: "Claude Code setup",
    description:
      "What CLAUDE.md, hooks and permission rules do in Claude Code, where each file lives, and a small builder that writes starter snippets for you.",
    group: "claude",
    publishedAt: PUBLISHED_AT,
  },
  {
    path: "/ai-lab/building-with-claude/structured-output",
    title: "Structured Output and JSON Schema, Explained",
    shortTitle: "Prompting and structured output",
    description:
      "How to get clean JSON back from a model, what a JSON schema is, and a checker that tests sample output against a schema in your browser.",
    group: "claude",
    publishedAt: PUBLISHED_AT,
  },
  {
    path: "/ai-lab/building-with-claude/tool-design-and-mcp",
    title: "Tool Design and MCP: Write Tool Descriptions That Work",
    shortTitle: "Tools and MCP",
    description:
      "What MCP is, how a model picks a tool, and a lab that scores your tool description with simple checks.",
    group: "claude",
    publishedAt: PUBLISHED_AT,
  },
  {
    path: "/ai-lab/building-with-claude/prompt-caching-and-compaction",
    title: "Prompt Caching and Context Compaction, Explained",
    shortTitle: "Context management",
    description:
      "How prompt caching reuses the start of a prompt, and how compaction shrinks a long chat. Two small demos with illustrative numbers.",
    group: "claude",
    publishedAt: PUBLISHED_AT,
  },
];

export const LEARN_INDEX_PAGE: LearnPage = {
  path: LEARN_INDEX_PATH,
  title: "AI Explainers in Plain Language",
  shortTitle: "All explainers",
  description:
    "Short, plain-language explainers on embeddings, cosine similarity, chunking, semantic search and RAG. Each one links to a tool you can try.",
  group: "reference",
  publishedAt: PUBLISHED_AT,
};

export const CLAUDE_HUB_PAGE: LearnPage = {
  path: CLAUDE_HUB_PATH,
  title: "Building with Claude: Core Concepts in Plain Language",
  shortTitle: "Building with Claude",
  description:
    "A plain-language guide to the ideas behind building with Claude: agents, Claude Code setup, structured output, tools and MCP, and managing context.",
  group: "reference",
  publishedAt: PUBLISHED_AT,
};

export const GLOSSARY_PAGE: LearnPage = {
  path: GLOSSARY_PATH,
  title: "AI Glossary: RAG, Embeddings, Agents and More",
  shortTitle: "AI glossary",
  description:
    "Simple definitions of the AI words you keep running into, like token, embedding, chunk, agent, MCP and prompt caching.",
  group: "reference",
  publishedAt: PUBLISHED_AT,
};

export const ALL_LEARN_PAGES: LearnPage[] = [
  LEARN_INDEX_PAGE,
  ...EXPLAINER_PAGES,
  CLAUDE_HUB_PAGE,
  ...CLAUDE_PAGES,
  GLOSSARY_PAGE,
];

export function getLearnPage(path: string): LearnPage {
  const page = ALL_LEARN_PAGES.find((item) => item.path === path);
  if (!page) {
    throw new Error(`Unknown learn page: ${path}`);
  }
  return page;
}

/** Links to the interactive AI Lab tools, used in "try it" boxes. */
export const AI_LAB_TOOL_LINKS = {
  embeddings: { href: "/ai-lab/embedding-visualizer", label: "Embedding Visualizer" },
  semanticSearch: {
    href: "/ai-lab/semantic-search-playground",
    label: "Semantic Search Playground",
  },
  contextWindow: {
    href: "/ai-lab/context-window-visualizer",
    label: "Context Window Visualizer",
  },
  rag: { href: "/ai-lab/rag-explorer", label: "RAG Explorer" },
  vectorSearch: { href: "/ai-lab/vector-search-explorer", label: "Vector Search Explorer" },
  promptLab: { href: "/ai-lab/prompt-engineering-lab", label: "Prompt Engineering Lab" },
  agentSimulator: { href: "/ai-lab/ai-agent-simulator", label: "AI Agent Simulator" },
} as const;
