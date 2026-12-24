import type { Metadata } from "next";
import { siteConfig } from "@/lib/constants/site";
import {
  defaultLocale,
  getPublicLocales,
  localeLanguageTags,
  localizePath,
  type Locale,
} from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { absoluteUrl, resolveMetadataBase } from "@/lib/seo/urls";

export type MetadataOverrides = {
  title?: string;
  /** Full title rendered verbatim, without the brand suffix. */
  absoluteTitle?: string;
  description?: string;
  image?: string;
  /** Skip the default image so a colocated opengraph-image/twitter-image file is used. */
  useFileImage?: boolean;
  path?: string;
  canonicalUrl?: string;
  noIndex?: boolean;
  locale?: Locale;
  openGraphType?: "website" | "article";
};

/** Per-route SEO copy for public marketing and content index pages. */
export const pageSeo = {
  projects: {
    title: "Projects",
    description:
      "Projects by Shriyash Sharma, AI Engineer: Next.js platforms, RAG pipelines, pgvector semantic search, and AI-assisted products built for real users.",
    path: "/projects",
  },
  caseStudies: {
    title: "Case Studies",
    description:
      "Engineering case studies by Shriyash Sharma on architecture decisions, RAG pipelines, delivery trade-offs, and measurable product outcomes.",
    path: "/case-studies",
  },
  blog: {
    title: "Blog",
    description:
      "Technical writing by Shriyash Sharma on AI engineering, RAG, embeddings, vector search, and building production Next.js platforms.",
    path: "/blog",
  },
  architecture: {
    title: "Architecture",
    description:
      "Architecture notes on APIs, RAG systems, content pipelines, and platform design decisions behind Shriyash Sharma's AI portfolio platform.",
    path: "/architecture",
  },
  about: {
    title: "About",
    // Rendered verbatim (no brand suffix) to avoid "About Shriyash Sharma — Shriyash Sharma".
    absoluteTitle: "About | Shriyash Sharma, AI Engineer",
    description:
      "Shriyash Sharma is a Claude Certified AI Engineer (Anthropic) and Google Cloud Generative AI Leader in Pune, with 8+ years building Next.js products and RAG systems.",
    path: "/about",
  },
  speaking: {
    title: "Speaking",
    description:
      "Internal tech talks and knowledge sessions by Shriyash Sharma on React, Next.js, RAG, AI-assisted engineering, and frontend architecture.",
    path: "/speaking",
  },
  videos: {
    title: "AI Videos in Hinglish",
    description:
      "Short cartoon videos in Hinglish by Shriyash Sharma, AI Engineer. Each one explains a single AI idea, such as Transformers, for complete beginners.",
    path: "/videos",
  },
  contact: {
    title: "Contact",
    description:
      "Contact Shriyash Sharma about full-time AI Engineer, GenAI full-stack, and senior engineering roles, remote or in Pune. Send a message or view the resume.",
    path: "/contact",
  },
  assistant: {
    title: "AI assistant",
    description:
      "Chat with the portfolio's AI guide. Answers are grounded in indexed projects, case studies, architecture notes, and articles.",
    path: "/assistant",
  },
  aiLab: {
    title: "AI Lab",
    description:
      "Free, hands-on tools that show how AI chatbots, AI search and agents work, in plain language. Try RAG, embeddings and vector search in your browser.",
    path: "/ai-lab",
  },
  aiLabRagExplorer: {
    title: "RAG Explorer",
    description:
      "Watch an AI look things up before it answers. Follow each step of RAG, from cutting a document into pieces to an answer that shows its sources.",
    path: "/ai-lab/rag-explorer",
  },
  aiLabContextWindowVisualizer: {
    title: "Context Window Visualizer",
    description:
      "See how much text an AI model can read at once, count tokens, and watch what gets cut off when a document is too long.",
    path: "/ai-lab/context-window-visualizer",
  },
  aiLabSemanticSearchPlayground: {
    title: "Semantic Search Playground",
    description:
      "Run two searches side by side: one that matches your exact words and one that matches your meaning. See why AI search finds more.",
    path: "/ai-lab/semantic-search-playground",
  },
  aiLabEmbeddingVisualizer: {
    title: "Embedding Visualizer",
    description:
      "See how AI turns words into numbers and places them on a map of meaning, so similar ideas sit close together.",
    path: "/ai-lab/embedding-visualizer",
  },
  aiLabVectorSearchExplorer: {
    title: "Vector Search Explorer",
    description:
      "Try vector search in your browser. See how documents get a score against your question, and why fast search can miss a good match.",
    path: "/ai-lab/vector-search-explorer",
  },
  aiLabPromptEngineeringLab: {
    title: "Prompt Engineering Lab",
    description:
      "Put five versions of the same prompt side by side. See what a role, an example, a set layout or time to think does to the answer.",
    path: "/ai-lab/prompt-engineering-lab",
  },
  tools: {
    title: "Free Recruiter & HR Tools",
    description:
      "Free recruiter and HR tools that run in your browser: a Boolean search string builder, a resume vs job description matcher and a notice period calculator.",
    path: "/tools",
  },
  toolsBooleanSearch: {
    title: "Boolean Search String Builder",
    description:
      "Free Boolean search string generator for recruiters. Build LinkedIn, Google X-ray, GitHub and Naukri searches from job titles, skills and locations.",
    path: "/tools/boolean-search-builder",
  },
  toolsResumeMatcher: {
    title: "Resume vs Job Description Matcher",
    description:
      "Free resume keyword matcher. Paste a job description and a resume to get a match score and the missing keywords. Runs in your browser; nothing is uploaded.",
    path: "/tools/resume-jd-matcher",
  },
  toolsNoticePeriod: {
    title: "Notice Period Calculator",
    description:
      "Free notice period calculator. Find the last working day for a 30, 60 or 90 day notice period, count working days, and work out the notice buyout amount.",
    path: "/tools/notice-period-calculator",
  },
  aiLabAgentSimulator: {
    title: "AI Agent Simulator",
    description:
      "Step through an AI agent as it plans, uses tools, fixes a mistake and answers. A scripted demo that runs in your browser.",
    path: "/ai-lab/ai-agent-simulator",
  },
} as const;

export type PageSeoKey = keyof typeof pageSeo;

export function buildMetadata(overrides: MetadataOverrides = {}): Metadata {
  const locale = overrides.locale ?? defaultLocale;
  const dictionary = getDictionary(locale);
  const title =
    overrides.absoluteTitle ??
    (overrides.title ? `${overrides.title} — ${siteConfig.name}` : dictionary.meta.title);
  const description = overrides.description ?? dictionary.meta.description;
  const image = overrides.image
    ? { url: overrides.image, alt: title }
    : siteConfig.ogImage;
  const path = overrides.path ?? "/";
  // AI Lab and /tools pages each have their own generated share image
  // (opengraph-image.tsx). Setting `images` here would override it.
  const useFileImage =
    !overrides.image &&
    (overrides.useFileImage ?? (path.startsWith("/ai-lab") || path.startsWith("/tools")));
  const canonical = overrides.canonicalUrl ?? absoluteUrl(path);

  const publicLocales = getPublicLocales();
  const languageAlternates =
    publicLocales.length > 1
      ? Object.fromEntries(
          publicLocales.map((item) => [
            localeLanguageTags[item],
            absoluteUrl(localizePath(path, item)),
          ])
        )
      : undefined;

  return {
    title: {
      // `absolute` renders this exact string and ignores any ancestor
      // `title.template`, preventing the brand suffix from being appended twice
      // (root layout + page both build a fully-branded title).
      absolute: title,
    },
    description,
    applicationName: siteConfig.name,
    creator: siteConfig.author.name,
    publisher: siteConfig.author.name,
    // Favicon: src/app/icon.png (512) and apple-icon.png (180) — square, trimmed, light bg.
    metadataBase: resolveMetadataBase(),
    alternates: {
      canonical,
      ...(languageAlternates
        ? {
            languages: {
              ...languageAlternates,
              "x-default": absoluteUrl(localizePath(path, defaultLocale)),
            },
          }
        : {}),
    },
    openGraph: {
      type: overrides.openGraphType ?? "website",
      locale: localeLanguageTags[locale].replace("-", "_"),
      url: canonical,
      title,
      description,
      siteName: siteConfig.name,
      ...(useFileImage ? {} : { images: [image] }),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(useFileImage ? {} : { images: [image] }),
      site: siteConfig.author.twitter,
      creator: siteConfig.author.twitter,
    },
    robots: overrides.noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
    authors: [{ name: siteConfig.author.name, url: absoluteUrl("/about") }],
  };
}

export function pageMetadata(
  key: PageSeoKey,
  overrides: MetadataOverrides = {}
): Metadata {
  const page = pageSeo[key];
  return buildMetadata({
    title: page.title,
    absoluteTitle: "absoluteTitle" in page ? page.absoluteTitle : undefined,
    description: page.description,
    path: page.path,
    ...overrides,
  });
}
