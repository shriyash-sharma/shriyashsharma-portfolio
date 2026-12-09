/**
 * Data and maths for the Vector Search Explorer.
 *
 * Everything here runs in the browser with no API calls. Documents are
 * hand-placed 2D teaching vectors (an angle on a circle), so cosine similarity
 * is simply the cosine of the angle between the query and a document. The
 * example query vectors are precomputed the same way. Real systems use
 * hundreds or thousands of dimensions, but the ranking logic is identical.
 */

export type VectorDoc = {
  id: number;
  text: string;
  /** Direction of the document's vector, in degrees. */
  angle: number;
};

export type VectorQuery = {
  text: string;
  /** Precomputed direction of the query's vector, in degrees. */
  angle: number;
  /** What this example teaches, shown with the results. */
  lesson: string;
};

export type Bucket = {
  id: number;
  label: string;
  /** Centroid direction in degrees. */
  centroid: number;
};

export const VECTOR_DOCS: VectorDoc[] = [
  { id: 1, text: "Redis caches hot API responses", angle: 18 },
  { id: 2, text: "Async endpoints raise API throughput", angle: 30 },
  { id: 3, text: "CDNs serve static files close to users", angle: 8 },
  { id: 4, text: "Connection pooling avoids slow database connects", angle: 42 },
  { id: 5, text: "Profiling finds slow request handlers", angle: 55 },
  { id: 6, text: "PostgreSQL read replicas spread query load", angle: 72 },
  { id: 7, text: "Database indexes cut query latency", angle: 96 },
  { id: 8, text: "Foreign keys keep related rows consistent", angle: 115 },
  { id: 9, text: "Full-text search ranks matching words", angle: 140 },
  { id: 10, text: "Embeddings turn text into vectors", angle: 158 },
  { id: 11, text: "Vector databases store and search embeddings", angle: 150 },
  { id: 12, text: "Cosine similarity compares vector directions", angle: 170 },
  { id: 13, text: "RAG retrieves chunks before answering", angle: 192 },
  { id: 14, text: "Chunking splits documents into pieces", angle: 185 },
  { id: 15, text: "Grounding in sources reduces hallucinations", angle: 205 },
  { id: 16, text: "System prompts set the model's rules", angle: 225 },
  { id: 17, text: "Context windows limit how much fits in a prompt", angle: 240 },
  { id: 18, text: "Agents call tools step by step", angle: 255 },
  { id: 19, text: "Rate limiting blocks abusive traffic", angle: 280 },
  { id: 20, text: "API keys must never reach the browser", angle: 300 },
  { id: 21, text: "Auth tokens expire to limit damage", angle: 292 },
  { id: 22, text: "Server components ship less JavaScript", angle: 330 },
  { id: 23, text: "Lazy loading speeds up first paint", angle: 352 },
  { id: 24, text: "Image compression shrinks page weight", angle: 342 },
];

/**
 * Buckets for the approximate search illustration (IVF-style: documents are
 * grouped around centroids, and a query only searches the closest buckets).
 * HNSW uses a graph instead of buckets, but the speed-vs-recall trade-off is
 * the same idea.
 */
export const VECTOR_BUCKETS: Bucket[] = [
  { id: 0, label: "Performance", centroid: 45 },
  { id: 1, label: "Data & search", centroid: 135 },
  { id: 2, label: "LLMs & RAG", centroid: 225 },
  { id: 3, label: "Security & web", centroid: 315 },
];

export const VECTOR_QUERIES: VectorQuery[] = [
  {
    text: "speed up slow database queries",
    angle: 80,
    lesson:
      "The best match is about database indexes. It sits just over the edge of the nearest bucket. Search one bucket and you miss it. Search two and you find it.",
  },
  {
    text: "why does AI make things up",
    angle: 215,
    lesson:
      "All the good matches are in one bucket. So the fast search gets the same results as the full search, and it only checks a quarter of the documents.",
  },
  {
    text: "how do computers compare meaning",
    angle: 160,
    lesson:
      "Most good matches are in the nearest bucket. The fast search misses one close call. For many apps that's fine, because it saves a lot of work.",
  },
  {
    text: "stop bots from hammering the API",
    angle: 288,
    lesson:
      "Try raising the minimum score. Weak matches drop off the list, even when there's room for more results.",
  },
];

export const VECTOR_SEARCH_KEYWORDS = [
  "Vector Search Explained",
  "Cosine Similarity",
  "Top-k Retrieval",
  "Approximate Nearest Neighbor",
  "HNSW",
  "IVF Index",
  "Recall vs Latency",
  "Vector Database",
  "Similarity Threshold",
  "RAG Retrieval",
];

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Cosine similarity of two 2D unit vectors given by their angles. */
export function cosineFromAngles(a: number, b: number): number {
  return Math.cos(toRadians(a - b));
}

/** Smallest angle between two directions, in degrees (0–180). */
export function angleBetween(a: number, b: number): number {
  const diff = Math.abs((((a - b) % 360) + 360) % 360);
  return diff > 180 ? 360 - diff : diff;
}

/** The bucket a document belongs to (closest centroid). */
export function bucketOf(angle: number): number {
  let best = VECTOR_BUCKETS[0];
  for (const bucket of VECTOR_BUCKETS) {
    if (angleBetween(angle, bucket.centroid) < angleBetween(angle, best.centroid)) {
      best = bucket;
    }
  }
  return best.id;
}

/** Buckets ordered from closest to farthest from the query. */
export function bucketsByDistance(queryAngle: number): Bucket[] {
  return [...VECTOR_BUCKETS].sort(
    (a, b) => angleBetween(queryAngle, a.centroid) - angleBetween(queryAngle, b.centroid)
  );
}

export type ScoredDoc = VectorDoc & { score: number; bucket: number };

/**
 * Rank documents by cosine similarity. With `probe` set, only documents in the
 * `probe` closest buckets are compared (approximate search).
 */
export function searchVectors(
  queryAngle: number,
  options: { topK: number; threshold: number; probe?: number }
): { results: ScoredDoc[]; compared: number; belowThreshold: ScoredDoc[] } {
  const allowed =
    options.probe === undefined
      ? null
      : new Set(bucketsByDistance(queryAngle).slice(0, options.probe).map((b) => b.id));
  const candidates = VECTOR_DOCS.map((doc) => ({
    ...doc,
    bucket: bucketOf(doc.angle),
    score: cosineFromAngles(queryAngle, doc.angle),
  })).filter((doc) => allowed === null || allowed.has(doc.bucket));

  const ranked = candidates.sort((a, b) => b.score - a.score).slice(0, options.topK);
  return {
    results: ranked.filter((doc) => doc.score >= options.threshold),
    belowThreshold: ranked.filter((doc) => doc.score < options.threshold),
    compared: candidates.length,
  };
}
