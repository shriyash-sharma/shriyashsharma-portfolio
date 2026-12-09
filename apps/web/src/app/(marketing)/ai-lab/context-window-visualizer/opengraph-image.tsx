import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "Context Window Visualizer | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "AI Lab · Interactive tool",
    title: "Context Window Visualizer",
    subtitle: "See how much text an AI can read at once",
  });
}
