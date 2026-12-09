import semanticSearchDataset from "./semantic-search-dataset.json";

export type SemanticDatasetRecord = {
  id: number;
  text: string;
  embedding: number[];
};

export type KeywordResult = {
  id: number;
  text: string;
  score: number;
  matchedTerms: string[];
};

export type SemanticResult = {
  id: number;
  text: string;
  score: number;
};

const SYNONYM_BUCKETS: Record<string, string[]> = {
  api: ["api", "apis", "backend", "service", "services", "endpoint", "endpoints"],
  semantic: ["semantic", "meaning", "intent", "concept", "conceptual"],
  search: ["search", "retrieval", "retrieve", "find", "ranking", "rank"],
  embedding: ["embedding", "embeddings", "vector", "vectors"],
  rag: ["rag", "grounded", "retrievalaugmented", "retrieval-augmented"],
  database: ["postgresql", "postgres", "database", "sql", "redis"],
  frontend: ["nextjs", "next", "frontend", "ui", "web"],
  backend: ["fastapi", "python", "backend", "server"],
  agent: ["agent", "agents", "tool", "tools", "planning"],
  saas: ["saas", "tenant", "multitenant", "architecture", "system", "design"],
};

const VARIANT_TO_CANONICAL = new Map<string, string>(
  Object.entries(SYNONYM_BUCKETS).flatMap(([canonical, variants]) =>
    variants.map((variant) => [variant, canonical] as const)
  )
);

const WORD_RE = /[a-z0-9]+/g;
const DEFAULT_TOP_K = 5;
const EMBEDDING_DIMENSION =
  semanticSearchDataset.length > 0
    ? semanticSearchDataset[0].embedding.length
    : 64;

/**
 * Words that carry no search meaning. Keyword search ignores them so a query
 * like "how do I make my app faster" does not match every document that
 * happens to contain "do" or "i".
 */
const STOPWORDS = new Set([
  "a", "about", "after", "all", "an", "and", "any", "are", "as", "at", "be",
  "been", "but", "by", "can", "could", "did", "do", "does", "doing", "even",
  "for", "from", "get", "got", "had", "has", "have", "how", "i", "if", "in",
  "into", "is", "it", "its", "just", "make", "me", "more", "my", "no", "not",
  "of", "on", "or", "our", "out", "should", "so", "some", "than", "that",
  "the", "their", "them", "then", "there", "these", "they", "this", "those",
  "to", "up", "us", "very", "want", "was", "we", "were", "what", "when",
  "where", "which", "who", "why", "will", "with", "would", "you", "your",
]);

export const SEMANTIC_SEARCH_QUERY_MAX_CHARS = 240;
export const SEMANTIC_SEARCH_DATASET: SemanticDatasetRecord[] =
  semanticSearchDataset as SemanticDatasetRecord[];

export const SEMANTIC_SEARCH_FAQ = [
  {
    question: "What is semantic search?",
    answer:
      "Semantic search retrieves results by meaning and intent, not only exact keyword overlap. It compares embedding vectors to find conceptually similar content.",
  },
  {
    question: "How is semantic search different from keyword search?",
    answer:
      "Keyword search depends on literal term matches. Semantic search maps text to vectors, so it can match related ideas even when vocabulary differs.",
  },
  {
    question: "What are embeddings?",
    answer:
      "Embeddings are numeric vectors representing text meaning. Similar texts are encoded as vectors pointing in similar directions in high-dimensional space.",
  },
  {
    question: "What is cosine similarity?",
    answer:
      "Cosine similarity measures the angle between vectors. A value near 1 means strong semantic alignment; lower values mean weaker relation.",
  },
  {
    question: "How does semantic search help RAG systems?",
    answer:
      "RAG uses semantic retrieval to fetch relevant chunks before generation. Better retrieval improves grounding, reduces hallucinations, and increases answer quality.",
  },
] as const;

/**
 * Precomputed semantic results for the example queries.
 *
 * Live semantic search is paused for now (the runtime embedding fell back to a
 * hash, which ranked everything as unrelated). These rankings were picked by
 * hand from the dataset to show what an embedding model returns for each
 * query; the scores are illustrative cosine similarities, not live output.
 * `relevantIds` marks the documents that genuinely answer the query, so the
 * page can score both searches the same way.
 */
export type SemanticExample = {
  query: string;
  /** What this example teaches, shown above the results. */
  lesson: string;
  relevantIds: number[];
  semantic: { id: number; score: number; why: string }[];
};

export const SEMANTIC_SEARCH_EXAMPLES: SemanticExample[] = [
  {
    query: "make my app load faster",
    lesson:
      "Keyword search only finds documents that happen to say \"load\". The others talk about latency, caching and throughput instead of \"faster\" — semantic search links the ideas anyway.",
    relevantIds: [30, 15, 14, 4, 62],
    semantic: [
      { id: 30, score: 0.74, why: "caching hot responses = faster loads" },
      { id: 15, score: 0.71, why: "lower query latency = faster responses" },
      { id: 14, score: 0.66, why: "higher throughput = faster under load" },
      { id: 4, score: 0.61, why: "low-latency data store" },
      { id: 62, score: 0.55, why: "finding the cause of slow requests" },
    ],
  },
  {
    query: "stop bots from spamming my API",
    lesson:
      "\"Bots\" and \"spamming\" appear nowhere in the data. Semantic search maps them to abuse, rate limiting and authentication.",
    relevantIds: [16, 42],
    semantic: [
      { id: 16, score: 0.78, why: "\"abuse and burst traffic\" ≈ bot spam" },
      { id: 42, score: 0.62, why: "authentication blocks unknown callers" },
      { id: 23, score: 0.51, why: "general API auth and validation" },
      { id: 65, score: 0.46, why: "protecting API keys" },
      { id: 13, score: 0.41, why: "auth wiring in FastAPI" },
    ],
  },
  {
    query: "find answers when people word questions differently",
    lesson:
      "Keyword search catches the document that repeats the query's words. Semantic search also finds the ones that say the same thing in different words.",
    relevantIds: [25, 53, 18, 36, 35],
    semantic: [
      { id: 25, score: 0.79, why: "\"phrase the same question differently\"" },
      { id: 53, score: 0.73, why: "paraphrased intent" },
      { id: 18, score: 0.7, why: "synonyms match without shared words" },
      { id: 36, score: 0.63, why: "keyword search misses alternative wording" },
      { id: 35, score: 0.58, why: "queries that omit exact terms" },
    ],
  },
  {
    query: "stop the chatbot from making things up",
    lesson:
      "\"Making things up\" is never written in the data — \"hallucination\" and \"grounding\" are. Semantic search connects them.",
    relevantIds: [40, 5, 24, 71],
    semantic: [
      { id: 40, score: 0.76, why: "\"reduces hallucination\" = making things up" },
      { id: 5, score: 0.65, why: "answers with grounded context" },
      { id: 24, score: 0.6, why: "find the right evidence first" },
      { id: 71, score: 0.55, why: "feed the LLM relevant context" },
      { id: 45, score: 0.44, why: "only relevant info in the prompt" },
    ],
  },
  {
    query: "Redis",
    lesson:
      "Keyword search wins here: an exact name is a literal match. Semantic search drifts to a related idea (PostgreSQL) because it ranks by meaning.",
    relevantIds: [4, 16, 30, 44, 64],
    semantic: [
      { id: 4, score: 0.72, why: "Redis described directly" },
      { id: 30, score: 0.68, why: "Redis caching" },
      { id: 44, score: 0.64, why: "Redis streams and pub-sub" },
      { id: 16, score: 0.6, why: "Redis rate limiting" },
      { id: 3, score: 0.5, why: "another database — related, but not Redis" },
    ],
  },
];

export const SEMANTIC_SEARCH_DEFAULT_QUERY = SEMANTIC_SEARCH_EXAMPLES[0].query;

/** The precomputed example for this query, if it is one of the examples. */
export function findSemanticExample(query: string): SemanticExample | undefined {
  const normalized = query.trim().toLowerCase();
  return SEMANTIC_SEARCH_EXAMPLES.find(
    (example) => example.query.toLowerCase() === normalized
  );
}

function tokenize(text: string): string[] {
  const lower = text.toLowerCase();
  return lower.match(WORD_RE) ?? [];
}

/** Very light stemming so "apis" matches "api" and "documents" matches "document". */
function stem(token: string): string {
  if (
    token.length > 3 &&
    token.endsWith("s") &&
    !/(ss|is|us)$/.test(token)
  ) {
    return token.slice(0, -1);
  }
  return token;
}

/** Query terms keyword search actually uses (no stopwords, stemmed, unique). */
export function keywordTerms(query: string): string[] {
  return Array.from(
    new Set(
      tokenize(query)
        .filter((term) => term.length > 1 && !STOPWORDS.has(term))
        .map(stem)
    )
  );
}

/** Whether a word in a document matches one of the keyword terms. */
export function isKeywordMatch(word: string, terms: string[]): boolean {
  return terms.includes(stem(word.toLowerCase()));
}

function canonicalTokens(tokens: string[]): string[] {
  const expanded: string[] = [];
  for (const token of tokens) {
    expanded.push(token);
    const canonical = VARIANT_TO_CANONICAL.get(token);
    if (canonical && canonical !== token) {
      expanded.push(canonical);
    }
  }
  return expanded;
}

export function deterministicEmbedding(text: string, dimension = EMBEDDING_DIMENSION): number[] {
  const tokens = canonicalTokens(tokenize(text));
  const vector = new Array<number>(dimension).fill(0);

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    const hash = hashString(token);
    const slot = hash[0] % dimension;
    const sign = hash[1] % 2 === 0 ? 1 : -1;
    const weight = 1 + ((token.length % 5) * 0.12);
    vector[slot] += sign * weight;

    if (i < tokens.length - 1) {
      const bigram = `${token}:${tokens[i + 1]}`;
      const bhash = hashString(bigram);
      const bslot = bhash[0] % dimension;
      const bsign = bhash[1] % 2 === 0 ? 1 : -1;
      vector[bslot] += bsign * 0.55;
    }
  }

  return normalize(vector);
}

function hashString(value: string): number[] {
  let h1 = 2166136261;
  let h2 = 16777619;
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 16777619);
    h2 ^= code * 31;
    h2 = Math.imul(h2, 1099511627);
  }
  return [Math.abs(h1), Math.abs(h2)];
}

function normalize(vector: number[]): number[] {
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0));
  if (norm <= 1e-12) {
    return vector;
  }
  return vector.map((value) => value / norm);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const n = Math.min(a.length, b.length);
  if (n === 0) {
    return 0;
  }

  let dot = 0;
  let an = 0;
  let bn = 0;

  for (let i = 0; i < n; i += 1) {
    const av = a[i] ?? 0;
    const bv = b[i] ?? 0;
    dot += av * bv;
    an += av * av;
    bn += bv * bv;
  }

  if (an <= 1e-12 || bn <= 1e-12) {
    return 0;
  }

  return dot / (Math.sqrt(an) * Math.sqrt(bn));
}

/**
 * Literal keyword search: a document matches a term only when it contains
 * that exact word (after light stemming). No synonyms — that is the point of
 * comparing it with semantic search.
 */
export function keywordSearch(query: string, topK = DEFAULT_TOP_K): KeywordResult[] {
  const terms = keywordTerms(query);
  if (terms.length === 0) return [];

  return SEMANTIC_SEARCH_DATASET
    .map((row) => {
      const words = new Set(tokenize(row.text).map(stem));
      const matchedTerms = terms.filter((term) => words.has(term));
      return {
        id: row.id,
        text: row.text,
        matchedTerms,
        score: matchedTerms.length,
      };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || a.id - b.id)
    .slice(0, topK);
}

export function semanticSearch(
  queryEmbedding: number[],
  topK = DEFAULT_TOP_K
): SemanticResult[] {
  return SEMANTIC_SEARCH_DATASET
    .map((row) => ({
      id: row.id,
      text: row.text,
      score: cosineSimilarity(queryEmbedding, row.embedding),
    }))
    .sort((a, b) => b.score - a.score || a.id - b.id)
    .slice(0, topK);
}

export function similarityTier(score: number): {
  label: string;
  colorClass: string;
} {
  if (score >= 0.95) {
    return { label: "Very Similar", colorClass: "bg-[#1f4f3a] text-[#b8f7d0]" };
  }
  if (score >= 0.8) {
    return { label: "Strong Match", colorClass: "bg-[#204a5a] text-[#bde8ff]" };
  }
  if (score >= 0.6) {
    return { label: "Related", colorClass: "bg-[#4c4421] text-[#ffe4a8]" };
  }
  if (score >= 0.4) {
    return { label: "Weak Match", colorClass: "bg-[#5a3726] text-[#ffd0b7]" };
  }
  return { label: "Unrelated", colorClass: "bg-[#4a2733] text-[#ffc1cf]" };
}

export function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}
