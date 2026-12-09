import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "AI explainers in plain language | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "AI Lab · Explainers",
    title: "AI explainers in plain language",
    subtitle: "Embeddings, chunking, search and RAG in simple words",
  });
}
