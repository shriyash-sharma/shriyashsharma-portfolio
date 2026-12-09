import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "Vector Search Explorer | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "AI Lab · Interactive tool",
    title: "Vector Search Explorer",
    subtitle: "Watch a search rank documents by meaning",
  });
}
