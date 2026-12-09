/**
 * Data for the Prompt Engineering Lab.
 *
 * Everything is precomputed: the outputs below were written in advance to
 * illustrate how a typical chat model responds to each prompt variant. Nothing
 * is generated live, so the page costs nothing to run.
 *
 * Variants are cumulative: each one adds a single technique to the previous
 * prompt, so visitors can see what that one change does.
 */

export type PromptVariantId = "plain" | "role" | "examples" | "format" | "steps";

export type PromptVariant = {
  id: PromptVariantId;
  label: string;
  /** The technique this variant adds, in one short phrase. */
  adds: string;
};

export const PROMPT_VARIANTS: PromptVariant[] = [
  { id: "plain", label: "Plain request", adds: "Just the task" },
  { id: "role", label: "+ Role", adds: "A system prompt that sets who the model is" },
  { id: "examples", label: "+ Examples", adds: "One or two worked examples (few-shot)" },
  { id: "format", label: "+ Output format", adds: "An exact format to follow" },
  { id: "steps", label: "+ Think step by step", adds: "Ask it to reason before answering" },
];

export type PromptQuality = { label: string; ok: boolean };

export type PromptRun = {
  /** The full prompt sent for this variant. */
  prompt: string;
  /** Precomputed, illustrative model output. */
  output: string;
  /** One line: what changed compared with the previous variant. */
  lesson: string;
  checks: PromptQuality[];
};

export type PromptTask = {
  id: string;
  title: string;
  goal: string;
  runs: Record<PromptVariantId, PromptRun>;
};

const REVIEW = `"Ordered the noise-cancelling headphones. Sound is great and battery lasts all week, but the ear cushions started peeling after a month and support took 9 days to reply."`;

const EMAIL = `"Hi team, can we move Thursday's design review to Friday 3pm? Priya and Arjun need to join. Please bring the updated checkout mockups. — Meera"`;

const PROBLEM = `"A café sells coffee for ₹120 and a muffin for ₹80. On Monday it sold 40 coffees and some muffins for a total of ₹7,200. How many muffins did it sell?"`;

export const PROMPT_TASKS: PromptTask[] = [
  {
    id: "review",
    title: "Summarize a product review",
    goal: "A short, balanced summary a support team can scan.",
    runs: {
      plain: {
        prompt: `Summarize this review:\n${REVIEW}`,
        output:
          "The customer bought noise-cancelling headphones. They think the sound quality is great and the battery lasts a long time, lasting all week. However, they had some problems: the ear cushions began peeling after about a month of use, and when they contacted customer support it took 9 days to get a response, which they were unhappy about. Overall the review is mixed.",
        lesson: "It works, but it's long and repeats the review. The model doesn't know who it's for.",
        checks: [
          { label: "Accurate", ok: true },
          { label: "Short", ok: false },
          { label: "Easy to scan", ok: false },
        ],
      },
      role: {
        prompt: `System: You are a support analyst. Write for busy teammates.\n\nSummarize this review:\n${REVIEW}`,
        output:
          "Mixed review. Customer likes the sound and week-long battery, but the ear cushions peeled after a month and support took 9 days to reply — a quality and response-time issue worth flagging.",
        lesson: "A role sets the audience and tone, so the answer gets shorter and more useful.",
        checks: [
          { label: "Accurate", ok: true },
          { label: "Short", ok: true },
          { label: "Easy to scan", ok: false },
        ],
      },
      examples: {
        prompt: `System: You are a support analyst. Write for busy teammates.\n\nExample review: "Fast delivery, but the charger stopped working in a week."\nExample summary: Delivery praised; charger failed within a week (defect).\n\nSummarize this review:\n${REVIEW}`,
        output:
          "Sound and battery praised; ear cushions peeled within a month (defect); support replied after 9 days (slow).",
        lesson: "An example shows the exact style you want — far more reliable than describing it.",
        checks: [
          { label: "Accurate", ok: true },
          { label: "Short", ok: true },
          { label: "Easy to scan", ok: true },
        ],
      },
      format: {
        prompt: `System: You are a support analyst. Write for busy teammates.\n\n(example as before)\n\nSummarize this review. Reply only as:\nSentiment: <positive|mixed|negative>\nPraise: <comma list>\nIssues: <comma list>\nAction: <one line>\n\nReview: ${REVIEW}`,
        output:
          "Sentiment: mixed\nPraise: sound quality, battery life\nIssues: ear cushions peeling after 1 month, 9-day support reply\nAction: Log cushion defect with QA; review support response times.",
        lesson: "A fixed format makes the output predictable — your code or dashboard can read it.",
        checks: [
          { label: "Accurate", ok: true },
          { label: "Short", ok: true },
          { label: "Easy to scan", ok: true },
        ],
      },
      steps: {
        prompt: `(same as + Output format)\n\nFirst think step by step about what the customer liked and disliked, then give the formatted answer.`,
        output:
          "Thinking: Positives are sound and battery. Negatives are a physical defect (cushions) and a service problem (slow support). Two issues vs two positives → mixed.\n\nSentiment: mixed\nPraise: sound quality, battery life\nIssues: ear cushions peeling after 1 month, 9-day support reply\nAction: Log cushion defect with QA; review support response times.",
        lesson: "Little gain on an easy task — step-by-step reasoning just adds length here. Use it where logic matters.",
        checks: [
          { label: "Accurate", ok: true },
          { label: "Short", ok: false },
          { label: "Easy to scan", ok: true },
        ],
      },
    },
  },
  {
    id: "email",
    title: "Extract details from an email",
    goal: "Clean data a calendar app can use.",
    runs: {
      plain: {
        prompt: `Get the details from this email:\n${EMAIL}`,
        output:
          "Meera is asking to move the design review from Thursday to Friday at 3pm. Priya and Arjun need to attend, and everyone should bring the updated checkout mockups.",
        lesson: "Correct, but it's a sentence — a program can't reliably pull fields out of it.",
        checks: [
          { label: "Accurate", ok: true },
          { label: "Machine-readable", ok: false },
          { label: "Complete", ok: true },
        ],
      },
      role: {
        prompt: `System: You are a scheduling assistant that extracts meeting details.\n\nGet the details from this email:\n${EMAIL}`,
        output:
          "Meeting: Design review\nOld time: Thursday\nNew time: Friday, 3:00 PM\nAttendees: Priya, Arjun\nPrep: Updated checkout mockups\nRequested by: Meera",
        lesson: "The role nudges it toward structure, but the field names are its own choice and may change next time.",
        checks: [
          { label: "Accurate", ok: true },
          { label: "Machine-readable", ok: false },
          { label: "Complete", ok: true },
        ],
      },
      examples: {
        prompt: `System: You are a scheduling assistant that extracts meeting details.\n\nExample email: "Can we push standup to 10am tomorrow? Add Ravi."\nExample output: {"meeting":"standup","new_time":"10:00","new_day":"tomorrow","attendees":["Ravi"]}\n\nGet the details from this email:\n${EMAIL}`,
        output:
          '{"meeting":"design review","new_time":"15:00","new_day":"Friday","attendees":["Priya","Arjun"]}',
        lesson: "The example teaches the JSON shape — but it also dropped the old day and the prep note, because the example didn't have them.",
        checks: [
          { label: "Accurate", ok: true },
          { label: "Machine-readable", ok: true },
          { label: "Complete", ok: false },
        ],
      },
      format: {
        prompt: `System: You are a scheduling assistant that extracts meeting details.\n\n(example as before)\n\nReturn ONLY JSON with exactly these keys: meeting, old_day, new_day, new_time (24h), attendees (array), prep (string or null), requested_by. Use null for anything not stated.\n\nEmail: ${EMAIL}`,
        output:
          '{"meeting":"design review","old_day":"Thursday","new_day":"Friday","new_time":"15:00","attendees":["Priya","Arjun"],"prep":"updated checkout mockups","requested_by":"Meera"}',
        lesson: "Naming every field (and saying what to do when one is missing) gives complete, consistent data.",
        checks: [
          { label: "Accurate", ok: true },
          { label: "Machine-readable", ok: true },
          { label: "Complete", ok: true },
        ],
      },
      steps: {
        prompt: `(same as + Output format)\n\nThink step by step before answering.`,
        output:
          'Step 1: The meeting is the design review. Step 2: It moves from Thursday to Friday at 3pm…\n{"meeting":"design review","old_day":"Thursday","new_day":"Friday","new_time":"15:00","attendees":["Priya","Arjun"],"prep":"updated checkout mockups","requested_by":"Meera"}',
        lesson: "This broke the \"ONLY JSON\" rule — the reasoning text in front would crash a JSON parser. Don't mix the two.",
        checks: [
          { label: "Accurate", ok: true },
          { label: "Machine-readable", ok: false },
          { label: "Complete", ok: true },
        ],
      },
    },
  },
  {
    id: "math",
    title: "Solve a word problem",
    goal: "The right number, with working you can check.",
    runs: {
      plain: {
        prompt: `Answer this: ${PROBLEM}`,
        output: "It sold 90 muffins.",
        lesson: "Wrong — it divided the whole ₹7,200 by the muffin price and forgot the coffees. With no working shown, the slip is easy to miss.",
        checks: [
          { label: "Correct", ok: false },
          { label: "Shows working", ok: false },
          { label: "Checkable", ok: false },
        ],
      },
      role: {
        prompt: `System: You are a careful maths tutor.\n\nAnswer this: ${PROBLEM}`,
        output:
          "Coffee sales: 40 × ₹120 = ₹4,800. That leaves ₹7,200 − ₹4,800 = ₹2,400 for muffins. ₹2,400 ÷ ₹80 = 30 muffins.",
        lesson: "A tutor role makes it explain itself — and laying out the steps gets the right answer (30).",
        checks: [
          { label: "Correct", ok: true },
          { label: "Shows working", ok: true },
          { label: "Checkable", ok: true },
        ],
      },
      examples: {
        prompt: `System: You are a careful maths tutor.\n\nExample: "Pens cost ₹10, books ₹50. 3 books and some pens cost ₹200. How many pens?" → Books: 3×50=150. Left: 200−150=50. Pens: 50÷10=5. Answer: 5\n\nAnswer this: ${PROBLEM}`,
        output: "Coffee: 40×120=4,800. Left: 7,200−4,800=2,400. Muffins: 2,400÷80=30. Answer: 30",
        lesson: "The example sets a compact, consistent layout for the working.",
        checks: [
          { label: "Correct", ok: true },
          { label: "Shows working", ok: true },
          { label: "Checkable", ok: true },
        ],
      },
      format: {
        prompt: `(same as + Examples)\n\nEnd with a line exactly like: ANSWER: <number>`,
        output: "Coffee: 40×120=4,800. Left: 7,200−4,800=2,400. Muffins: 2,400÷80=30.\nANSWER: 30",
        lesson: "A fixed final line lets a program grab the answer without parsing prose.",
        checks: [
          { label: "Correct", ok: true },
          { label: "Shows working", ok: true },
          { label: "Checkable", ok: true },
        ],
      },
      steps: {
        prompt: `(same as + Output format)\n\nThink step by step and double-check your arithmetic before the final line.`,
        output:
          "Coffee: 40×120=4,800. Left: 7,200−4,800=2,400. Muffins: 2,400÷80=30.\nCheck: 4,800 + 30×80 = 4,800 + 2,400 = 7,200 ✓\nANSWER: 30",
        lesson: "On multi-step problems, asking it to reason and self-check catches slips that a bare answer would hide.",
        checks: [
          { label: "Correct", ok: true },
          { label: "Shows working", ok: true },
          { label: "Checkable", ok: true },
        ],
      },
    },
  },
];

export const PROMPT_LAB_KEYWORDS = [
  "Prompt Engineering Explained",
  "System Prompt",
  "Few-shot Prompting",
  "Structured Output",
  "JSON Output Prompt",
  "Chain of Thought",
  "Prompt Examples",
  "LLM Prompting",
  "Prompt Design",
  "AI Engineering",
];
