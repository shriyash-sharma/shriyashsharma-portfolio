import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "AI glossary in plain language | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "AI Lab · Glossary",
    title: "AI glossary in plain language",
    subtitle: "Token, embedding, agent, MCP and more, in one line each",
  });
}
