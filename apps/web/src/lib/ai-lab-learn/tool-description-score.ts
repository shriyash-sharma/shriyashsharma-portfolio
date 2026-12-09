/**
 * Simple, rule-based checks for a tool definition. This is a teaching aid,
 * not a model. Each check looks for a plain signal in the text.
 */

export type ToolCheck = {
  id: string;
  label: string;
  passed: boolean;
  points: number;
  tip: string;
};

export type ToolScore = { score: number; max: number; checks: ToolCheck[] };

const VAGUE_NAMES = new Set(["tool", "run", "do", "helper", "action", "execute", "process", "handle", "get", "data", "api", "query", "search", "call"]);

function words(text: string) {
  return text.trim().split(/\s+/).filter(Boolean);
}

function has(text: string, patterns: RegExp[]) {
  return patterns.some((p) => p.test(text));
}

export function scoreToolDefinition(name: string, description: string, schemaText: string): ToolScore {
  const desc = description.trim();
  const lower = desc.toLowerCase();
  const wordCount = words(desc).length;
  const cleanName = name.trim();

  let schema: Record<string, unknown> | null = null;
  try {
    const parsed = JSON.parse(schemaText);
    schema = parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : null;
  } catch {
    schema = null;
  }
  const props =
    schema && typeof schema.properties === "object" && schema.properties
      ? (schema.properties as Record<string, Record<string, unknown>>)
      : {};
  const propEntries = Object.entries(props);
  const required = Array.isArray(schema?.required) ? (schema?.required as unknown[]) : [];

  const checks: ToolCheck[] = [
    {
      id: "name-format",
      label: "Name uses only letters, numbers, _ or -",
      passed: /^[a-zA-Z0-9_-]{1,64}$/.test(cleanName),
      points: 5,
      tip: "Use a short name like search_orders. Skip spaces and symbols.",
    },
    {
      id: "name-specific",
      label: "Name says what it acts on",
      passed: cleanName.length > 0 && !VAGUE_NAMES.has(cleanName.toLowerCase()) && /[_-]/.test(cleanName),
      points: 10,
      tip: "A name like search is vague. search_help_articles tells the model what it searches.",
    },
    {
      id: "length",
      label: "Description has some detail (25+ words)",
      passed: wordCount >= 25,
      points: 15,
      tip: `Your description has ${wordCount} words. The model only knows what you write here, so say more.`,
    },
    {
      id: "what",
      label: "Says what the tool does",
      passed: has(lower, [/^(search|get|fetch|find|create|update|delete|send|list|look|return|check|read|write|calculate|convert)/, /\b(this tool|it) (searches|gets|fetches|finds|creates|updates|sends|lists|looks|returns|checks|reads)\b/]),
      points: 15,
      tip: "Open with a verb: 'Searches the help center for...' or 'Creates a support ticket...'.",
    },
    {
      id: "when",
      label: "Says when to use it",
      passed: has(lower, [/\buse (this|it)\b/, /\bwhen (the|a|you)\b/, /\bcall (this|it)\b/]),
      points: 15,
      tip: "Add a line like 'Use this when the user asks about an order they already placed.'",
    },
    {
      id: "when-not",
      label: "Says when NOT to use it, or its limits",
      passed: has(lower, [/\bdo not\b/, /\bdon't\b/, /\bnot for\b/, /\bonly\b/, /\binstead\b/, /\bcannot\b/, /\blimit/]),
      points: 10,
      tip: "Tell the model what this tool is not for, so it doesn't pick it by mistake.",
    },
    {
      id: "returns",
      label: "Says what comes back",
      passed: has(lower, [/\breturns?\b/, /\bresponds? with\b/, /\byou get\b/, /\boutputs?\b/]),
      points: 10,
      tip: "Say what the result looks like: 'Returns up to 5 articles with title, link and a short summary.'",
    },
    {
      id: "example",
      label: "Gives an example or a format",
      passed: has(lower, [/\be\.g\./, /\bfor example\b/, /\bsuch as\b/, /\bformat\b/, /\blike "/]),
      points: 5,
      tip: "One short example input helps the model fill in parameters the right way.",
    },
    {
      id: "schema-valid",
      label: "Input schema is valid JSON with properties",
      passed: schema !== null && propEntries.length > 0,
      points: 5,
      tip: "The input schema should be a JSON object with a properties list.",
    },
    {
      id: "param-docs",
      label: "Every parameter has a description",
      passed: propEntries.length > 0 && propEntries.every(([, p]) => typeof p?.description === "string" && (p.description as string).trim().length >= 8),
      points: 5,
      tip: "Describe each parameter, including its format, like 'Order ID such as ORD-1234'.",
    },
    {
      id: "required",
      label: "Required parameters are listed",
      passed: required.length > 0,
      points: 5,
      tip: "Mark which parameters the model must always fill in with a required list.",
    },
  ];

  const max = checks.reduce((sum, c) => sum + c.points, 0);
  const score = checks.reduce((sum, c) => sum + (c.passed ? c.points : 0), 0);
  return { score: Math.round((score / max) * 100), max: 100, checks };
}
