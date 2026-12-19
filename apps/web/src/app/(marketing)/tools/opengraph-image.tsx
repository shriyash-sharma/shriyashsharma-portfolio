import { renderAiLabOgImage } from "@/lib/seo/og-image";

export const alt = "Free Recruiter & HR Tools | Free recruiter tool by Shriyash Sharma";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return renderAiLabOgImage({
    eyebrow: "Free recruiter tool",
    title: "Free Recruiter & HR Tools",
    subtitle: "Boolean search, resume matching and notice period, in your browser",
    footer: "shriyashsharma.com/tools",
  });
}
