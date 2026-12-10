import type { ApiContentItem } from "@/lib/api/contracts/content";

type Metadata = ApiContentItem["metadata"];

/** Read a string from CMS metadata (snake_case or camelCase keys). */
export function metadataString(
  metadata: Metadata,
  ...keys: string[]
): string | undefined {
  for (const key of keys) {
    const value = metadata[key];
    if (typeof value === "string" && value.trim()) {
      return value.trim();
    }
  }
  return undefined;
}

export function metadataBoolean(metadata: Metadata, ...keys: string[]): boolean {
  for (const key of keys) {
    const value = metadata[key];
    if (value === true || value === "true" || value === 1) {
      return true;
    }
  }
  return false;
}

export const ASSISTANT_QUESTIONS_METADATA_KEY = "assistant_questions";

/** Parse assistant prompt suggestions (one per line, or JSON string array). */
export function metadataAssistantQuestions(metadata: Metadata): string[] {
  const raw = metadataString(
    metadata,
    ASSISTANT_QUESTIONS_METADATA_KEY,
    "assistantQuestions"
  );
  if (!raw) {
    return [];
  }

  if (raw.startsWith("[")) {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        return parsed
          .filter((item): item is string => typeof item === "string")
          .map((item) => item.trim())
          .filter(Boolean);
      }
    } catch {
      // fall through to newline split
    }
  }

  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

/**
 * Normalize a single tag for display.
 * CMS data occasionally arrives as a concatenated lowercase slug
 * (e.g. "nextjsreactsupabase"). This helper capitalizes the first letter
 * of known technology names embedded in the tag. If no known boundary
 * is found, it falls back to simple capitalisation.
 */
const KNOWN_TECH = [
  "Next.js", "React", "Supabase", "TailwindCSS", "TypeScript",
  "PostgreSQL", "FastAPI", "Node.js", "Redis", "Docker",
  "GraphQL", "Prisma", "tRPC", "Vercel", "AWS", "Python",
  "OpenAI", "Groq", "pgvector", "Playwright",
] as const;

export function normalizeTag(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return trimmed;

  // If the tag already contains spaces or separators, leave it alone.
  if (/[\s,·]/.test(trimmed)) return trimmed;

  // Try to split known tech names out of a concatenated slug.
  let remainder = trimmed.toLowerCase();
  const found: string[] = [];
  const sortedTech = [...KNOWN_TECH].sort((a, b) => b.length - a.length);

  for (const tech of sortedTech) {
    const lowerTech = tech.toLowerCase().replace(/[.\s]/g, "");
    const idx = remainder.indexOf(lowerTech);
    if (idx !== -1) {
      found.push(tech);
      remainder = remainder.slice(0, idx) + remainder.slice(idx + lowerTech.length);
    }
  }

  if (found.length > 0) {
    // Return individual known names; leftover fragments are discarded
    // (they're usually empty or single letters from the slug).
    return found.join(", ");
  }

  // Fallback: capitalise first letter.
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

/** Split stack metadata (comma-separated string or JSON array string). */
export function metadataStack(metadata: Metadata): string[] {
  const raw = metadataString(metadata, "stack");
  if (!raw) {
    return [];
  }
  if (raw.startsWith("[")) {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        return parsed.filter((item): item is string => typeof item === "string");
      }
    } catch {
      // fall through to comma split
    }
  }
  return raw.split(",").map((part) => part.trim()).filter(Boolean);
}
