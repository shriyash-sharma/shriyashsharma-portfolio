import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "Cosine similarity explained | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "AI Lab · Explainer",
    title: "Cosine similarity explained",
    subtitle: "The score that says how close two meanings are",
  });
}
