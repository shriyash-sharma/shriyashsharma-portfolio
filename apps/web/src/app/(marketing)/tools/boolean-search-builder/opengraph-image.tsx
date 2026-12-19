import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "Boolean Search String Builder | Free recruiter tool by Shriyash Sharma";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "Free recruiter tool",
    title: "Boolean Search String Builder",
    subtitle: "LinkedIn, Google X-ray and Naukri searches without syntax errors",
    footer: "shriyashsharma.com/tools",
  });
}
