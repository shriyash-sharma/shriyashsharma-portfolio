import type { Metadata } from "next";
import { breadcrumbJsonLd, faqPageJsonLd, techArticleJsonLd } from "@/lib/seo/json-ld";
import { buildMetadata } from "@/lib/seo/metadata";
import { absoluteUrl } from "@/lib/seo/urls";
import type { GlossaryTerm } from "./glossary";
import { CLAUDE_HUB_PAGE, LEARN_INDEX_PAGE, type LearnPage } from "./pages";

export function learnMetadata(page: LearnPage): Metadata {
  return buildMetadata({
    title: page.title,
    description: page.description,
    path: page.path,
    openGraphType: "article",
  });
}

function parentCrumb(page: LearnPage) {
  if (page.group === "explainer") {
    return [{ name: "Explainers", path: LEARN_INDEX_PAGE.path }];
  }
  if (page.group === "claude") {
    return [{ name: "Building with Claude", path: CLAUDE_HUB_PAGE.path }];
  }
  return [];
}

/** TechArticle + breadcrumb (+ FAQ when given) for a learning page. */
export function learnPageJsonLd(
  page: LearnPage,
  faq?: ReadonlyArray<{ question: string; answer: string }>
) {
  const data: Array<Record<string, unknown>> = [
    techArticleJsonLd({
      title: page.title,
      description: page.description,
      path: page.path,
      datePublished: page.publishedAt,
    }),
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "AI Lab", path: "/ai-lab" },
      ...parentCrumb(page),
      { name: page.shortTitle, path: page.path },
    ]),
  ];
  if (faq && faq.length) {
    data.push(faqPageJsonLd([...faq]));
  }
  return data;
}

/** schema.org DefinedTermSet for the glossary page. */
export function definedTermSetJsonLd({
  name,
  description,
  path,
  terms,
}: {
  name: string;
  description: string;
  path: string;
  terms: GlossaryTerm[];
}) {
  const url = absoluteUrl(path);
  return {
    "@context": "https://schema.org",
    "@type": "DefinedTermSet",
    "@id": `${url}#terms`,
    name,
    description,
    url,
    inLanguage: "en",
    hasDefinedTerm: terms.map((t) => ({
      "@type": "DefinedTerm",
      "@id": `${url}#${t.id}`,
      name: t.term,
      description: t.definition,
      url: `${url}#${t.id}`,
      inDefinedTermSet: `${url}#terms`,
    })),
  };
}
