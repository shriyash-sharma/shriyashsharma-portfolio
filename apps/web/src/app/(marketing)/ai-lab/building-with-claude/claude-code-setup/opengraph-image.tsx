import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "Claude Code setup: CLAUDE.md, hooks and permissions | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "Building with Claude",
    title: "Claude Code setup: CLAUDE.md, hooks and permissions",
    subtitle: "What each one does, plus a starter file builder",
  });
}
