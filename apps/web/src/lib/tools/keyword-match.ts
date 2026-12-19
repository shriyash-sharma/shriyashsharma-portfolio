/**
 * Resume vs job description keyword matcher.
 *
 * Runs fully in the browser: no text leaves the page. It pulls the keywords a
 * job description repeats or names as skills, then checks which ones the
 * resume mentions. Pure functions only, so it is unit tested with `node --test`.
 */

export type KeywordHit = {
  /** Keyword as shown to the user. */
  term: string;
  /** How many times the job description mentions it. */
  jdCount: number;
  /** True when it is a recognised skill, tool or qualification. */
  isSkill: boolean;
  /** Share of the total score this keyword carries. */
  weight: number;
};

export type KeywordMatchResult = {
  /** 0 to 100, weighted by how much the job description stresses each keyword. */
  score: number;
  matched: KeywordHit[];
  missing: KeywordHit[];
  /** Number of words in each text, for the summary line. */
  jdWords: number;
  resumeWords: number;
};

/** Multi-word skills recognised as one keyword. Matched before single words. */
const PHRASE_SKILLS = [
  "machine learning", "deep learning", "data science", "data analysis", "data analytics",
  "data engineering", "data visualization", "natural language processing", "computer vision",
  "large language models", "prompt engineering", "generative ai", "react native",
  "next.js", "node.js", "vue.js", ".net", "asp.net", "spring boot", "ruby on rails", "rest api", "rest apis",
  "microservices architecture", "system design", "distributed systems", "unit testing",
  "test automation", "continuous integration", "power bi", "google analytics",
  "project management", "product management", "program management", "stakeholder management",
  "change management", "people management", "team management", "vendor management",
  "talent acquisition", "employee engagement", "performance management", "payroll processing",
  "employee relations", "succession planning", "workforce planning", "hr operations",
  "applicant tracking", "campus hiring", "lateral hiring", "end-to-end recruitment",
  "full-cycle recruiting", "boolean search", "sales strategy", "business development",
  "account management", "customer success", "lead generation", "digital marketing",
  "content marketing", "social media", "search engine optimization", "financial modeling",
  "financial analysis", "supply chain", "quality assurance", "user research", "ux design",
  "ui design", "problem solving", "cross-functional", "agile methodology", "google cloud",
  "ms excel", "microsoft excel", "advanced excel",
];

/** Single words recognised as skills, tools or qualifications. */
const SINGLE_SKILLS = new Set([
  "javascript", "typescript", "python", "java", "kotlin", "swift", "golang", "rust",
  "c++", "c#", ".net", "php", "ruby", "scala", "sql", "nosql", "html", "css", "sass",
  "react", "angular", "vue", "svelte", "redux", "graphql", "node", "express", "django",
  "flask", "fastapi", "spring", "laravel", "flutter", "android", "ios", "tailwind",
  "aws", "azure", "gcp", "docker", "kubernetes", "terraform", "ansible", "jenkins", "git",
  "github", "gitlab", "linux", "ci/cd", "devops", "mlops", "microservices", "kafka",
  "rabbitmq", "redis", "postgresql", "mysql", "mongodb", "elasticsearch", "snowflake",
  "databricks", "spark", "hadoop", "airflow", "tableau", "looker", "excel", "pandas",
  "numpy", "pytorch", "tensorflow", "scikit-learn", "llm", "llms", "rag", "nlp", "langchain",
  "openai", "embeddings", "agile", "scrum", "kanban", "jira", "confluence", "figma",
  "salesforce", "hubspot", "sap", "workday", "successfactors", "oracle", "zoho", "naukri",
  "linkedin", "sourcing", "recruitment", "recruiting", "onboarding", "payroll", "compliance",
  "hris", "ats", "compensation", "benefits", "negotiation", "leadership", "communication",
  "analytics", "seo", "sem", "b2b", "b2c", "saas", "crm", "erp", "security", "testing",
  "selenium", "cypress", "playwright", "jest", "api", "apis", "mba", "bba", "btech", "mca",
  "cpa", "pmp", "shrm", "gst", "accounting", "budgeting", "forecasting", "ux", "ui",
]);

/** Different spellings that mean the same keyword. */
const SYNONYMS: Record<string, string> = {
  js: "javascript",
  ts: "typescript",
  reactjs: "react",
  "react.js": "react",
  nodejs: "node.js",
  node: "node.js",
  nextjs: "next.js",
  vuejs: "vue.js",
  vue: "vue.js",
  k8s: "kubernetes",
  postgres: "postgresql",
  "ci-cd": "ci/cd",
  cicd: "ci/cd",
  llms: "llm",
  apis: "api",
  "rest apis": "rest api",
  ml: "machine learning",
  "gen ai": "generative ai",
  genai: "generative ai",
  "ms excel": "excel",
  "microsoft excel": "excel",
  "advanced excel": "excel",
  recruiting: "recruitment",
  "full-cycle recruiting": "end-to-end recruitment",
  "google cloud": "gcp",
};

/** Words that carry no meaning on their own in a job description. */
const STOPWORDS = new Set(
  (
    "a about above across after again against all also am an and any are as at be because been " +
    "before being below between both but by can could did do does doing down during each either " +
    "etc every few for from further had has have having he her here hers him his how i if in into " +
    "is it its itself just like may me might more most must my no nor not now of off on once only " +
    "or other our ours out over own per same she should so some such than that the their them then " +
    "there these they this those through to too under until up upon us very via was we were what " +
    "when where which while who whom why will with within without would you your yours " +
    // Job description filler.
    "ability able across candidate candidates company degree demonstrated desired develop " +
    "developing environment equivalent excellent experience experienced familiarity good great " +
    "help highly ideal including job join key knowledge least looking new opportunity plus " +
    "preferred proven related relevant required requirement requirements responsibilities " +
    "responsible role skill skills strong team teams understanding using work working world year " +
    "years year's well based level high best ensure across within make makes making take " +
    "provide support use used various deep solid hands-on hands bonus nice minimum maximum " +
    "qualification qualifications day days time get end range multiple across one two three " +
    "four five six seven eight nine ten first part full open want wants need needs"
  ).split(/\s+/)
);

const TOKEN_RE = /[a-z0-9][a-z0-9+#./-]*[a-z0-9+#]|[a-z0-9]/g;

/** Lowercase and tidy text so tokens and phrases compare cleanly. */
export function normalizeText(text: string): string {
  return ` ${text
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[•·●▪|()[\]{}<>:;!?"“”,]/g, " ")
    .replace(/\s+/g, " ")
    .trim()} `;
}

/** Map a raw token or phrase to its canonical keyword. */
export function canonical(term: string): string {
  const clean = term.toLowerCase().replace(/\.$/, "");
  return SYNONYMS[clean] ?? clean;
}

export function tokenize(text: string): string[] {
  const matches = text.toLowerCase().match(TOKEN_RE) ?? [];
  return matches.map((token) => token.replace(/[./-]+$/, ""));
}

function isSkill(term: string): boolean {
  return SINGLE_SKILLS.has(term) || PHRASE_SKILLS.includes(term);
}

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Count phrase occurrences on word boundaries in normalized text. */
function countPhrase(normalized: string, phrase: string): number {
  const re = new RegExp(`(?<![a-z0-9])${escapeRegExp(phrase)}(?![a-z0-9+#])`, "g");
  return normalized.match(re)?.length ?? 0;
}

/** Keywords in a text with how often each appears, synonyms merged. */
export function extractKeywords(text: string): Map<string, number> {
  const counts = new Map<string, number>();
  const add = (term: string, n = 1) => counts.set(term, (counts.get(term) ?? 0) + n);
  let normalized = normalizeText(text);

  // Phrases first, then blank them out so their words are not counted twice.
  const phrases = [...PHRASE_SKILLS, ...Object.keys(SYNONYMS).filter((key) => key.includes(" "))];
  phrases.sort((a, b) => b.length - a.length);
  for (const phrase of phrases) {
    const n = countPhrase(normalized, phrase);
    if (n > 0) {
      add(canonical(phrase), n);
      const re = new RegExp(`(?<![a-z0-9])${escapeRegExp(phrase)}(?![a-z0-9+#])`, "g");
      normalized = normalized.replace(re, " ");
    }
  }

  for (const token of tokenize(normalized)) {
    if (token.length < 2 && token !== "c" && token !== "r") continue;
    if (STOPWORDS.has(token) || /^\d+(\.\d+)?\+?$/.test(token)) continue;
    add(canonical(token));
  }
  return counts;
}

/** Words in a text, for the summary line. */
export function wordCount(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

/**
 * Pick the job description keywords worth checking: every recognised skill,
 * plus other words the description repeats. Weighted by mentions, with a
 * boost for recognised skills.
 */
export function pickJdKeywords(jd: string, limit = 40): Array<{ term: string; count: number; isSkill: boolean; score: number }> {
  const keywords = [...extractKeywords(jd).entries()]
    .map(([term, count]) => {
      const skill = isSkill(term);
      return { term, count, isSkill: skill, score: Math.min(count, 5) * (skill ? 3 : 1) };
    })
    .filter((item) => item.isSkill || item.count >= 2);
  keywords.sort((a, b) => b.score - a.score || b.count - a.count || a.term.localeCompare(b.term));
  return keywords.slice(0, limit);
}

export function matchResumeToJd(resume: string, jd: string): KeywordMatchResult {
  const jdKeywords = pickJdKeywords(jd);
  const resumeKeywords = extractKeywords(resume);
  const total = jdKeywords.reduce((sum, item) => sum + item.score, 0);

  const matched: KeywordHit[] = [];
  const missing: KeywordHit[] = [];
  let earned = 0;

  for (const item of jdKeywords) {
    const hit: KeywordHit = {
      term: item.term,
      jdCount: item.count,
      isSkill: item.isSkill,
      weight: total > 0 ? item.score / total : 0,
    };
    if (resumeKeywords.has(item.term)) {
      matched.push(hit);
      earned += item.score;
    } else {
      missing.push(hit);
    }
  }

  return {
    score: total > 0 ? Math.round((earned / total) * 100) : 0,
    matched,
    missing,
    jdWords: wordCount(jd),
    resumeWords: wordCount(resume),
  };
}

export type ScoreBand = { label: string; advice: string };

export function scoreBand(score: number): ScoreBand {
  if (score >= 75) {
    return {
      label: "Strong match",
      advice:
        "The resume covers most of what the job asks for. Check the missing list for anything the person has done but not written down.",
    };
  }
  if (score >= 50) {
    return {
      label: "Partial match",
      advice:
        "Several key skills are missing from the resume. If the person has them, add them in plain words; an ATS can only find what is written.",
    };
  }
  return {
    label: "Weak match",
    advice:
      "Most of the job's keywords are missing. Either the role is a stretch, or the resume describes the work in very different words.",
  };
}
