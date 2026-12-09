import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "Semantic Search Playground | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "AI Lab · Interactive tool",
    title: "Semantic Search Playground",
    subtitle: "Search by meaning, not just by matching words",
  });
}
