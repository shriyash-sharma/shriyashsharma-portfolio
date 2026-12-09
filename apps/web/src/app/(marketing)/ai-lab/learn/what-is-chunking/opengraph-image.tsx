import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "What is chunking in RAG? | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "AI Lab · Explainer",
    title: "What is chunking in RAG?",
    subtitle: "Why documents get cut into pieces before search",
  });
}
