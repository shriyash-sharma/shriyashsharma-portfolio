import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "Prompt caching and compaction | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "Building with Claude",
    title: "Prompt caching and compaction",
    subtitle: "Make long prompts cheaper and long chats last",
  });
}
