import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "Resume vs Job Description Matcher | Free recruiter tool by Shriyash Sharma";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "Free recruiter tool",
    title: "Resume vs Job Description Matcher",
    subtitle: "Match score and missing keywords, checked in your browser",
    footer: "shriyashsharma.com/tools",
  });
}
