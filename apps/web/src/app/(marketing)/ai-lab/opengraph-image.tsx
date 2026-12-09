import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "Learn how AI search and agents work | AI Lab";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "AI Lab",
    title: "Learn how AI search and agents work",
    subtitle: "Free, hands-on tools and plain-language guides",
  });
}
