/** Plain-language AI glossary. Each term links to a page that goes deeper, when one exists. */

export type GlossaryTerm = {
  id: string;
  term: string;
  definition: string;
  href?: string;
};

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: "agent",
    term: "Agent",
    definition:
      "A setup where a model works in a loop. It picks a tool, looks at the result and decides the next step, until the task is done.",
    href: "/ai-lab/building-with-claude/multi-agent-patterns",
  },
  {
    id: "agentic-loop",
    term: "Agent loop",
    definition:
      "The repeat cycle an agent runs: think, call a tool, read the result, then think again. Your code runs the tools and stops the loop.",
    href: "/ai-lab/building-with-claude/multi-agent-patterns",
  },
  {
    id: "chunk",
    term: "Chunk",
    definition:
      "A small piece of a longer document. RAG systems cut documents into chunks so search can return just the part that answers a question.",
    href: "/ai-lab/learn/what-is-chunking",
  },
  {
    id: "chunk-overlap",
    term: "Chunk overlap",
    definition:
      "A few words shared between one chunk and the next. It lowers the chance that an answer gets split down the middle.",
    href: "/ai-lab/learn/what-is-chunking",
  },
  {
    id: "claude-md",
    term: "CLAUDE.md",
    definition:
      "A Markdown file of standing instructions that Claude Code reads at the start of every session, like your build commands and coding rules.",
    href: "/ai-lab/building-with-claude/claude-code-setup",
  },
  {
    id: "compaction",
    term: "Compaction",
    definition:
      "Swapping the older part of a long conversation for a short summary, so the chat fits in the context window and can keep going.",
    href: "/ai-lab/building-with-claude/prompt-caching-and-compaction",
  },
  {
    id: "context-window",
    term: "Context window",
    definition:
      "The most text a model can look at in one request. It counts everything: instructions, chat history, documents, tool results and the answer.",
    href: "/ai-lab/context-window-visualizer",
  },
  {
    id: "cosine-similarity",
    term: "Cosine similarity",
    definition:
      "A score that says how closely two embeddings point the same way. Near 1 means very similar meaning. Near 0 means unrelated.",
    href: "/ai-lab/learn/cosine-similarity-explained",
  },
  {
    id: "embedding",
    term: "Embedding",
    definition:
      "A list of numbers that stands for the meaning of a piece of text. Texts with similar meaning get similar numbers.",
    href: "/ai-lab/learn/what-are-embeddings",
  },
  {
    id: "few-shot",
    term: "Few-shot prompting",
    definition:
      "Putting a few worked examples in your prompt so the model copies their style and format.",
    href: "/ai-lab/prompt-engineering-lab",
  },
  {
    id: "grounding",
    term: "Grounding",
    definition:
      "Making the model answer from sources you give it, instead of from memory. RAG is a common way to ground answers.",
    href: "/ai-lab/rag-explorer",
  },
  {
    id: "hallucination",
    term: "Hallucination",
    definition:
      "When a model states something false with confidence. Giving it the right sources and asking it to quote them helps.",
  },
  {
    id: "hook",
    term: "Hook",
    definition:
      "In Claude Code, a command or script that runs on its own at set moments, like just before a tool runs. It can block an action or tidy up after one.",
    href: "/ai-lab/building-with-claude/claude-code-setup",
  },
  {
    id: "json-schema",
    term: "JSON Schema",
    definition:
      "A standard way to describe the shape of JSON data: which fields exist, their types and which ones are required.",
    href: "/ai-lab/building-with-claude/structured-output",
  },
  {
    id: "keyword-search",
    term: "Keyword search",
    definition:
      "Search that looks for the exact words you typed. Fast and precise, but it misses results that use different words.",
    href: "/ai-lab/learn/keyword-vs-semantic-search",
  },
  {
    id: "llm",
    term: "LLM (large language model)",
    definition:
      "A model trained on a huge amount of text to predict the next word. Claude is an LLM.",
  },
  {
    id: "mcp",
    term: "MCP (Model Context Protocol)",
    definition:
      "An open standard for connecting AI apps to tools and data. You build a connector once as an MCP server, and any app that speaks MCP can use it.",
    href: "/ai-lab/building-with-claude/tool-design-and-mcp",
  },
  {
    id: "mcp-server",
    term: "MCP server",
    definition:
      "A program that offers tools, resources or prompts to an AI app over MCP. It can run on your machine or on the web.",
    href: "/ai-lab/building-with-claude/tool-design-and-mcp",
  },
  {
    id: "permissions",
    term: "Permission rules",
    definition:
      "Settings in Claude Code that say which actions Claude may take without asking, which need your OK, and which are never allowed.",
    href: "/ai-lab/building-with-claude/claude-code-setup",
  },
  {
    id: "prompt",
    term: "Prompt",
    definition: "The text you send to a model: your instructions, any examples and the question itself.",
    href: "/ai-lab/prompt-engineering-lab",
  },
  {
    id: "prompt-caching",
    term: "Prompt caching",
    definition:
      "Saving the start of a prompt that stays the same between requests, so later requests can reuse it. That makes them cheaper and faster.",
    href: "/ai-lab/building-with-claude/prompt-caching-and-compaction",
  },
  {
    id: "rag",
    term: "RAG (retrieval-augmented generation)",
    definition:
      "First search your own documents for the parts that match a question. Then give only those parts to the model so it answers from them.",
    href: "/ai-lab/rag-explorer",
  },
  {
    id: "reranking",
    term: "Reranking",
    definition:
      "A second, more careful pass that reorders search results so the best matches end up on top.",
  },
  {
    id: "semantic-search",
    term: "Semantic search",
    definition:
      "Search by meaning instead of exact words. It uses embeddings, so a search for \"cheap flights\" can find \"low-cost airfare\".",
    href: "/ai-lab/learn/keyword-vs-semantic-search",
  },
  {
    id: "structured-output",
    term: "Structured output",
    definition:
      "Getting a model to reply in a fixed format, usually JSON that matches a schema, so your code can read it without guessing.",
    href: "/ai-lab/building-with-claude/structured-output",
  },
  {
    id: "subagent",
    term: "Subagent",
    definition:
      "A helper agent that a main agent hands a task to. It works in its own fresh context window and reports back a summary.",
    href: "/ai-lab/building-with-claude/multi-agent-patterns",
  },
  {
    id: "system-prompt",
    term: "System prompt",
    definition:
      "Instructions that set up the model's role and rules for the whole conversation, sent before the user's messages.",
  },
  {
    id: "temperature",
    term: "Temperature",
    definition:
      "A setting for how much randomness goes into the reply. Lower gives steadier answers. Higher gives more varied ones.",
  },
  {
    id: "token",
    term: "Token",
    definition:
      "The small piece of text a model reads and writes, often part of a word. Limits and prices are counted in tokens.",
    href: "/ai-lab/context-window-visualizer",
  },
  {
    id: "tool-use",
    term: "Tool use",
    definition:
      "Letting a model ask your code to run a function, like a search or a database lookup, and then use the result in its answer.",
    href: "/ai-lab/building-with-claude/tool-design-and-mcp",
  },
  {
    id: "top-k",
    term: "Top-k",
    definition:
      "How many search results you keep. Top-3 means you pass the three best matches to the model.",
    href: "/ai-lab/vector-search-explorer",
  },
  {
    id: "vector-database",
    term: "Vector database",
    definition:
      "A database built to store embeddings and quickly find the ones closest to a query.",
    href: "/ai-lab/vector-search-explorer",
  },
];
