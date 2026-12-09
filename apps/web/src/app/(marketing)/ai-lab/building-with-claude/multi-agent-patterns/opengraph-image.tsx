import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "Agents and multi-agent patterns | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "Building with Claude",
    title: "Agents and multi-agent patterns",
    subtitle: "Six common setups, each with a diagram",
  });
}
