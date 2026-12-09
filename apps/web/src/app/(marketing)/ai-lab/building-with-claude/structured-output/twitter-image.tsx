import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "Structured output and JSON schema | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "Building with Claude",
    title: "Structured output and JSON schema",
    subtitle: "Get clean JSON back and check it in your browser",
  });
}
