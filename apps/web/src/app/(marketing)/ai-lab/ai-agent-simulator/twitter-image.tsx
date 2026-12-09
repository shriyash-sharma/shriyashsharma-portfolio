import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "AI Agent Simulator | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "AI Lab · Interactive tool",
    title: "AI Agent Simulator",
    subtitle: "Step through how an AI agent plans and uses tools",
  });
}
