import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "Prompt Engineering Lab | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "AI Lab · Interactive tool",
    title: "Prompt Engineering Lab",
    subtitle: "See how small prompt changes improve the answer",
  });
}
