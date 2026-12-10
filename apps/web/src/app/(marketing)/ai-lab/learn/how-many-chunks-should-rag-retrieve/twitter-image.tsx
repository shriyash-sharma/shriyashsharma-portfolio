import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "How many chunks should RAG retrieve? | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "AI Lab · Explainer",
    title: "How many chunks should RAG retrieve?",
    subtitle: "Start with about 4, then adjust from the answers",
  });
}
