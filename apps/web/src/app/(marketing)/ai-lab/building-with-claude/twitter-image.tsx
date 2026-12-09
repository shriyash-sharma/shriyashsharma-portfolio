import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "Building with Claude | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "AI Lab · Building with Claude",
    title: "Building with Claude",
    subtitle: "Agents, tools, structured output and context, in plain words",
  });
}
