import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "RAG Explorer | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "AI Lab · Interactive tool",
    title: "RAG Explorer",
    subtitle: "Follow every step as an AI looks things up before it answers",
  });
}
