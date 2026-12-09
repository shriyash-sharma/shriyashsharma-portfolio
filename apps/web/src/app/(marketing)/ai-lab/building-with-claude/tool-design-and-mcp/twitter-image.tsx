import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "Tool design and MCP | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "Building with Claude",
    title: "Tool design and MCP",
    subtitle: "Write tool descriptions a model can actually use",
  });
}
