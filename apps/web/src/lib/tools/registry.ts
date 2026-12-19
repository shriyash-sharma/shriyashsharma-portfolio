import type { LucideIcon } from "lucide-react";
import { CalendarClock, FileSearch, SearchCode } from "lucide-react";

/**
 * Free recruiter and HR tools at /tools.
 *
 * The /tools hub, related-tool links, the sitemap (via pageSeo) and llms.txt
 * all describe the same tools; this registry is the single list the UI reads.
 */
export type RecruiterTool = {
  slug: string;
  title: string;
  /** One line under the title on cards. */
  tagline: string;
  description: string;
  href: string;
  icon: LucideIcon;
  /** Accent used for the card icon. */
  accent: string;
  /** Who it is for, shown as a chip. */
  audience: string;
  keywords: string[];
};

export const TOOLS_HUB_PATH = "/tools";

export const recruiterTools: RecruiterTool[] = [
  {
    slug: "boolean-search-builder",
    title: "Boolean Search String Builder",
    tagline: "Build LinkedIn and Google X-ray searches without syntax errors",
    description:
      "Type job titles, skills, locations and words to leave out. Get a correct Boolean string for LinkedIn, Google X-ray, Naukri or your ATS, and open it in one click.",
    href: "/tools/boolean-search-builder",
    icon: SearchCode,
    accent: "#0ea5e9",
    audience: "Sourcers and recruiters",
    keywords: [
      "boolean search string generator",
      "linkedin boolean search",
      "google x-ray search",
      "naukri boolean search",
      "sourcing tool for recruiters",
    ],
  },
  {
    slug: "resume-jd-matcher",
    title: "Resume vs Job Description Matcher",
    tagline: "See which job keywords a resume has, and which it is missing",
    description:
      "Paste a job description and a resume. Get a match score, the keywords the resume already covers and the ones it is missing, worked out in your browser.",
    href: "/tools/resume-jd-matcher",
    icon: FileSearch,
    accent: "#10b981",
    audience: "Recruiters and job seekers",
    keywords: [
      "resume keyword matcher",
      "resume vs job description",
      "ats resume checker",
      "resume match score",
      "job description keywords",
    ],
  },
  {
    slug: "notice-period-calculator",
    title: "Notice Period Calculator",
    tagline: "Find the last working day and the notice buyout amount",
    description:
      "Enter the resignation date and the notice period in days, weeks or months. Get the last working day, the working days left and the buyout cost of leaving early.",
    href: "/tools/notice-period-calculator",
    icon: CalendarClock,
    accent: "#f59e0b",
    audience: "HR, recruiters and employees",
    keywords: [
      "notice period calculator",
      "last working day calculator",
      "notice period buyout calculator",
      "90 days notice period calculator",
      "relieving date calculator",
    ],
  },
];

export function getRecruiterTool(slug: string): RecruiterTool {
  const tool = recruiterTools.find((item) => item.slug === slug);
  if (!tool) throw new Error(`Unknown tool: ${slug}`);
  return tool;
}
