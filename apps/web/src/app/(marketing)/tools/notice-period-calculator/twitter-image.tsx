import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "Notice Period Calculator | Free recruiter tool by Shriyash Sharma";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "Free recruiter tool",
    title: "Notice Period Calculator",
    subtitle: "Last working day and notice buyout in seconds",
    footer: "shriyashsharma.com/tools",
  });
}
