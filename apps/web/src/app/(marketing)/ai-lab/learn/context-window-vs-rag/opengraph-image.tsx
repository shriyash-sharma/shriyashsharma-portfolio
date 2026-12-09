import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "Context window vs RAG | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "AI Lab · Explainer",
    title: "Context window vs RAG",
    subtitle: "Paste everything, or search first? How to choose",
  });
}
