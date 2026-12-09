import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "Keyword vs semantic search | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "AI Lab · Explainer",
    title: "Keyword vs semantic search",
    subtitle: "Matching words vs matching meaning, and when each wins",
  });
}
