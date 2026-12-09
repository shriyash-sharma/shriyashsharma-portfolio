import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "What are embeddings? | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "AI Lab · Explainer",
    title: "What are embeddings?",
    subtitle: "How AI turns text into numbers that capture meaning",
  });
}
