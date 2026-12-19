/**
 * Boolean search string builder for recruiters and sourcers.
 *
 * Pure functions only (no React, no path aliases) so they can be unit tested
 * with `node --test` and reused by the UI.
 */

export type BooleanPlatform =
  | "linkedin"
  | "google-linkedin"
  | "google-github"
  | "job-board";

export type BooleanSearchInput = {
  /** Job titles; any of them may match (OR). */
  titles: string[];
  /** Skills every profile must have (AND). */
  mustHave: string[];
  /** Skills where at least one should match (OR group). */
  niceToHave: string[];
  /** Locations; any of them may match (OR). */
  locations: string[];
  /** Words to exclude (NOT). */
  exclude: string[];
  platform: BooleanPlatform;
};

export type BooleanSearchResult = {
  query: string;
  /** Google ignores words past roughly 32 terms; we warn before that. */
  termCount: number;
  warnings: string[];
  /** Ready-to-open search URL, or null for platforms without one. */
  searchUrl: string | null;
};

export const PLATFORM_LABELS: Record<BooleanPlatform, string> = {
  linkedin: "LinkedIn search",
  "google-linkedin": "Google X-ray: LinkedIn profiles",
  "google-github": "Google X-ray: GitHub profiles",
  "job-board": "Naukri, Indeed or an ATS",
};

const GOOGLE_TERM_LIMIT = 32;

/** Split comma- or newline-separated text into unique, trimmed terms. */
export function parseTerms(text: string): string[] {
  const seen = new Set<string>();
  const terms: string[] = [];
  for (const raw of text.split(/[,\n;]+/)) {
    const term = raw.replace(/["“”]/g, "").replace(/\s+/g, " ").trim();
    const key = term.toLowerCase();
    if (term && !seen.has(key)) {
      seen.add(key);
      terms.push(term);
    }
  }
  return terms;
}

/** Quote a term when it has spaces or characters search engines split on. */
export function quoteTerm(term: string): string {
  const clean = term.replace(/["“”]/g, "").trim();
  if (!clean) return "";
  return /[\s\-/&().]/.test(clean) ? `"${clean}"` : clean;
}

function orGroup(terms: string[]): string {
  const quoted = terms.map(quoteTerm).filter(Boolean);
  if (quoted.length === 0) return "";
  if (quoted.length === 1) return quoted[0];
  return `(${quoted.join(" OR ")})`;
}

function isGoogle(platform: BooleanPlatform): boolean {
  return platform === "google-linkedin" || platform === "google-github";
}

/** Rough count of words Google weighs: operators and site: count too. */
function countTerms(query: string): number {
  return query
    .replace(/[()]/g, " ")
    .split(/\s+/)
    .filter((word) => word && word !== "OR").length;
}

export function buildBooleanSearch(input: BooleanSearchInput): BooleanSearchResult {
  const google = isGoogle(input.platform);
  const parts: string[] = [];

  if (input.platform === "google-linkedin") parts.push("site:linkedin.com/in");
  if (input.platform === "google-github") parts.push("site:github.com");

  const titles = orGroup(input.titles);
  if (titles) parts.push(titles);

  for (const skill of input.mustHave) {
    const quoted = quoteTerm(skill);
    if (quoted) parts.push(quoted);
  }

  const nice = orGroup(input.niceToHave);
  if (nice) parts.push(nice);

  const locations = orGroup(input.locations);
  if (locations) parts.push(locations);

  // Google joins words with an implicit AND; the others need it spelled out.
  let query = parts.join(google ? " " : " AND ");

  const excluded = input.exclude.map(quoteTerm).filter(Boolean);
  if (excluded.length > 0) {
    if (google) {
      query = [query, ...excluded.map((term) => `-${term}`)].filter(Boolean).join(" ");
    } else if (query) {
      query = `${query} NOT ${orGroup(input.exclude)}`;
    }
  }

  const warnings: string[] = [];
  const hasCriteria =
    input.titles.length + input.mustHave.length + input.niceToHave.length + input.locations.length > 0;
  if (!hasCriteria) {
    warnings.push("Add at least one job title or skill to build a search.");
  }

  const termCount = countTerms(query);
  if (google && termCount > GOOGLE_TERM_LIMIT) {
    warnings.push(
      `Google only reads about ${GOOGLE_TERM_LIMIT} words, and this search has ${termCount}. Remove a few nice-to-have skills or locations.`
    );
  }
  if (input.platform === "linkedin" && input.mustHave.length > 6) {
    warnings.push(
      "Long AND lists on LinkedIn return very few people. Move some must-have skills to nice-to-have."
    );
  }

  return {
    query: hasCriteria ? query : "",
    termCount: hasCriteria ? termCount : 0,
    warnings,
    searchUrl: hasCriteria ? buildSearchUrl(input.platform, query) : null,
  };
}

export function buildSearchUrl(platform: BooleanPlatform, query: string): string | null {
  const q = encodeURIComponent(query);
  switch (platform) {
    case "google-linkedin":
    case "google-github":
      return `https://www.google.com/search?q=${q}`;
    case "linkedin":
      return `https://www.linkedin.com/search/results/people/?keywords=${q}`;
    default:
      return null;
  }
}

const PARAM_KEYS = {
  titles: "t",
  mustHave: "m",
  niceToHave: "n",
  locations: "l",
  exclude: "x",
  platform: "p",
} as const;

const PLATFORMS = Object.keys(PLATFORM_LABELS) as BooleanPlatform[];

/** Encode the builder state as URL search params so a search can be shared. */
export function toSearchParams(input: BooleanSearchInput): URLSearchParams {
  const params = new URLSearchParams();
  for (const key of ["titles", "mustHave", "niceToHave", "locations", "exclude"] as const) {
    if (input[key].length > 0) params.set(PARAM_KEYS[key], input[key].join(","));
  }
  params.set(PARAM_KEYS.platform, input.platform);
  return params;
}

/** Read builder state back from URL search params; null when none are present. */
export function fromSearchParams(params: URLSearchParams): BooleanSearchInput | null {
  const hasAny = Object.values(PARAM_KEYS).some((key) => params.has(key));
  if (!hasAny) return null;
  const list = (key: string) => parseTerms(params.get(key) ?? "");
  const platform = params.get(PARAM_KEYS.platform) as BooleanPlatform | null;
  return {
    titles: list(PARAM_KEYS.titles),
    mustHave: list(PARAM_KEYS.mustHave),
    niceToHave: list(PARAM_KEYS.niceToHave),
    locations: list(PARAM_KEYS.locations),
    exclude: list(PARAM_KEYS.exclude),
    platform: platform && PLATFORMS.includes(platform) ? platform : "linkedin",
  };
}
