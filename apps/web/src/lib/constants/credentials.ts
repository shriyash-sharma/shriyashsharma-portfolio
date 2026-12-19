/**
 * Verified professional certifications.
 *
 * Every entry was checked against its public Credly page (issuer, dates and
 * skills copied from there). Read by the home hero, the About page, the
 * Person JSON-LD (`hasCredential`) and llms.txt. When one is renewed, update
 * the dates and URL here only.
 */
export type Credential = {
  slug: string;
  name: string;
  shortName: string;
  issuer: "Anthropic" | "Google Cloud";
  issuerUrl: string;
  level: "Foundational" | "Intermediate";
  /** ISO dates from the Credly page. */
  issued: string;
  expires: string;
  verifyUrl: string;
  image: string;
  description: string;
  skills: string[];
};

export const credentials: Credential[] = [
  {
    slug: "claude-certified-developer-professional",
    name: "Claude Certified Developer – Professional",
    shortName: "Claude Certified Developer",
    issuer: "Anthropic",
    issuerUrl: "https://www.anthropic.com",
    level: "Intermediate",
    issued: "2026-12-07",
    expires: "2027-12-07",
    verifyUrl: "https://www.credly.com/badges/5e4e556d-6eb0-44f3-9cd0-0f6f2b984d05",
    image: "/certifications/claude-certified-developer-professional.png",
    description:
      "For engineers accountable for the reliability, quality, cost and security of Claude-powered systems in production: multi-agent orchestration, evaluations, observability, incident response and secure tool-using agents.",
    skills: [
      "Multi-Agent Orchestration",
      "LLM Evaluation",
      "LLM Observability",
      "Claude Reliability",
      "Cost and Latency Optimization",
      "AI Agent Security",
      "AI Incident Response",
      "Agent Fleet Operations",
    ],
  },
  {
    slug: "claude-certified-architect-foundations",
    name: "Claude Certified Architect – Foundations",
    shortName: "Claude Certified Architect",
    issuer: "Anthropic",
    issuerUrl: "https://www.anthropic.com",
    level: "Foundational",
    issued: "2026-12-07",
    expires: "2027-12-07",
    verifyUrl: "https://www.credly.com/badges/1a119be6-0c30-47bb-8158-1a451ec54fa7",
    image: "/certifications/claude-certified-architect-foundations.png",
    description:
      "Designing and building production-grade applications with Claude using Claude Code, the Claude Agent SDK, the Claude API and MCP.",
    skills: [
      "AI System Design",
      "Claude Agent SDK",
      "Claude Code configuration",
      "Context Management",
      "Tool & MCP design",
      "Structured output",
      "Prompt Engineering",
      "Production reliability",
    ],
  },
  {
    slug: "google-cloud-generative-ai-leader",
    name: "Google Cloud Certified Generative AI Leader",
    shortName: "Generative AI Leader",
    issuer: "Google Cloud",
    issuerUrl: "https://cloud.google.com",
    level: "Foundational",
    issued: "2026-04-23",
    expires: "2029-04-23",
    verifyUrl: "https://www.credly.com/badges/5edd3aa1-196e-4af7-bfc1-38871428063e",
    image: "/certifications/google-cloud-generative-ai-leader.png",
    description:
      "Business-level knowledge of how generative AI transforms organisations, and how to lead responsible, practical gen AI adoption across functions.",
    skills: ["Generative AI strategy", "Responsible AI", "AI adoption", "Google Cloud gen AI"],
  },
];

/** Certified skills mapped to pages on this site that show them in practice. */
export const certifiedSkillProof: Array<{
  skill: string;
  credential: string;
  proof: Array<{ label: string; href: string }>;
}> = [
  {
    skill: "Multi-agent orchestration",
    credential: "Developer – Professional",
    proof: [
      { label: "Multi-agent patterns", href: "/ai-lab/building-with-claude/multi-agent-patterns" },
      { label: "AI Agent Simulator", href: "/ai-lab/ai-agent-simulator" },
    ],
  },
  {
    skill: "Cost, latency and context management",
    credential: "Developer – Professional · Architect",
    proof: [
      { label: "Prompt caching and compaction", href: "/ai-lab/building-with-claude/prompt-caching-and-compaction" },
      { label: "Context Window Visualizer", href: "/ai-lab/context-window-visualizer" },
    ],
  },
  {
    skill: "Tool and MCP design",
    credential: "Architect – Foundations",
    proof: [{ label: "Tool design and MCP", href: "/ai-lab/building-with-claude/tool-design-and-mcp" }],
  },
  {
    skill: "Claude Code configuration",
    credential: "Architect – Foundations",
    proof: [{ label: "Claude Code setup", href: "/ai-lab/building-with-claude/claude-code-setup" }],
  },
  {
    skill: "Structured output",
    credential: "Architect – Foundations",
    proof: [{ label: "Structured output", href: "/ai-lab/building-with-claude/structured-output" }],
  },
  {
    skill: "Prompt engineering",
    credential: "Architect – Foundations",
    proof: [{ label: "Prompt Engineering Lab", href: "/ai-lab/prompt-engineering-lab" }],
  },
  {
    skill: "AI system design and RAG",
    credential: "Architect – Foundations",
    proof: [
      { label: "RAG Explorer", href: "/ai-lab/rag-explorer" },
      { label: "Manual RAG over frameworks", href: "/architecture/manual-rag-over-general-frameworks" },
    ],
  },
  {
    skill: "Production reliability",
    credential: "Developer – Professional · Architect",
    proof: [
      { label: "TeamShastra offline-first case study", href: "/case-studies/teamshastra-offline-first-engineering-lessons" },
    ],
  },
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Dec 2026" from an ISO date, identical on server and client. */
export function credentialMonth(iso: string): string {
  const [year, month] = iso.split("-").map(Number);
  return `${MONTHS[month - 1]} ${year}`;
}
