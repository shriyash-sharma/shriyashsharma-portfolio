/**
 * Scripted traces for the AI Agent Simulator.
 *
 * These are hand-written simulations of how a tool-calling agent works through
 * a task. No model or tool is called, and the tool results are made-up sample
 * data, so the page costs nothing to run.
 */

export type AgentStepKind = "plan" | "tool" | "observation" | "error" | "answer";

export type AgentStep = {
  kind: AgentStepKind;
  /** Short heading for the timeline. */
  title: string;
  /** What the agent is thinking or saying at this step. */
  text: string;
  /** For tool calls: the tool name and its arguments. */
  tool?: string;
  args?: Record<string, unknown>;
  /** For observations and errors: what the tool returned. */
  result?: Record<string, unknown>;
};

export type AgentTool = {
  name: string;
  description: string;
};

export type AgentTask = {
  id: string;
  title: string;
  request: string;
  tools: AgentTool[];
  steps: AgentStep[];
  /** One line on what this trace teaches. */
  lesson: string;
};

export const AGENT_TASKS: AgentTask[] = [
  {
    id: "meeting",
    title: "Book a meeting",
    request: "Set up a 30-minute call with Priya next Tuesday afternoon.",
    lesson:
      "Agents don't always get it right the first time. A good one reads the error, works out what happened and tries again.",
    tools: [
      { name: "find_free_slots", description: "Finds times when people are free on a day" },
      { name: "create_event", description: "Adds a meeting to the calendar" },
      { name: "send_message", description: "Sends a chat message" },
    ],
    steps: [
      {
        kind: "plan",
        title: "Plan",
        text: "I need a time when we're both free on Tuesday afternoon. Then I'll book it and tell Priya. First I'll look for free times.",
      },
      {
        kind: "tool",
        title: "Use find_free_slots",
        text: "Checking both calendars for Tuesday, 12:00 to 18:00.",
        tool: "find_free_slots",
        args: { people: ["me", "priya"], day: "Tuesday", from: "12:00", to: "18:00", minutes: 30 },
      },
      {
        kind: "observation",
        title: "Result",
        text: "We're both free at two times.",
        result: { slots: ["14:00", "16:30"] },
      },
      {
        kind: "tool",
        title: "Use create_event",
        text: "Booking the earlier time.",
        tool: "create_event",
        args: { title: "Call with Priya", day: "Tuesday", start: "14:00", minutes: 30, attendees: ["priya"] },
      },
      {
        kind: "error",
        title: "Error",
        text: "The booking failed. Priya said yes to another meeting at 14:00 a moment ago. I won't give up. I'll check the free times again.",
        result: { error: "conflict", detail: "Priya accepted another invite at 14:00" },
      },
      {
        kind: "tool",
        title: "Try again: find_free_slots",
        text: "Checking again so I don't book a time that's gone.",
        tool: "find_free_slots",
        args: { people: ["me", "priya"], day: "Tuesday", from: "12:00", to: "18:00", minutes: 30 },
      },
      {
        kind: "observation",
        title: "Result",
        text: "Only 16:30 is still free.",
        result: { slots: ["16:30"] },
      },
      {
        kind: "tool",
        title: "Use create_event",
        text: "Booking 16:30 instead.",
        tool: "create_event",
        args: { title: "Call with Priya", day: "Tuesday", start: "16:30", minutes: 30, attendees: ["priya"] },
      },
      {
        kind: "observation",
        title: "Result",
        text: "Booked.",
        result: { status: "created", event_id: "evt_7Q2" },
      },
      {
        kind: "tool",
        title: "Use send_message",
        text: "Letting Priya know.",
        tool: "send_message",
        args: { to: "priya", text: "Booked a 30-min call Tue 4:30pm. 2pm got taken. Let me know if that doesn't work!" },
      },
      {
        kind: "answer",
        title: "Final answer",
        text: "Done. Your 30-minute call with Priya is booked for Tuesday at 4:30 PM. Someone took 2:00 PM just before I could book it, so I picked the next free time and messaged Priya.",
      },
    ],
  },
  {
    id: "bill",
    title: "Split a restaurant bill",
    request: "Our bill is ₹2,450. Add an 18% tip and split it between 3 people.",
    lesson:
      "AI models can make mistakes with sums. So the agent hands the maths to a calculator tool and doesn't guess.",
    tools: [
      { name: "calculator", description: "Does a sum exactly" },
      { name: "currency_format", description: "Writes a number as rupees" },
    ],
    steps: [
      {
        kind: "plan",
        title: "Plan",
        text: "I need two sums: the total with the tip, then each person's share. I'll use the calculator for both and not do them in my head.",
      },
      {
        kind: "tool",
        title: "Use calculator",
        text: "Total with an 18% tip.",
        tool: "calculator",
        args: { expression: "2450 * 1.18" },
      },
      {
        kind: "observation",
        title: "Result",
        text: "Total is 2,891.",
        result: { value: 2891 },
      },
      {
        kind: "tool",
        title: "Use calculator",
        text: "Split between 3.",
        tool: "calculator",
        args: { expression: "2891 / 3" },
      },
      {
        kind: "observation",
        title: "Result",
        text: "963.666… each. I'll round to the nearest rupee.",
        result: { value: 963.6667 },
      },
      {
        kind: "tool",
        title: "Use currency_format",
        text: "Writing the amounts as rupees.",
        tool: "currency_format",
        args: { values: [2891, 963.6667], round: "nearest" },
      },
      {
        kind: "observation",
        title: "Result",
        text: "Done.",
        result: { formatted: ["₹2,891", "₹964"] },
      },
      {
        kind: "answer",
        title: "Final answer",
        text: "With an 18% tip the total is ₹2,891. Each of you pays about ₹964. One person can pay ₹963 to make it add up exactly.",
      },
    ],
  },
  {
    id: "research",
    title: "Answer from documents",
    request: "What's our refund window for annual plans?",
    lesson:
      "The first search found nothing. The agent tried different words and didn't make up an answer. RAG works on the same idea: answer from real sources.",
    tools: [
      { name: "search_docs", description: "Searches the help pages" },
      { name: "read_doc", description: "Opens one help page" },
    ],
    steps: [
      {
        kind: "plan",
        title: "Plan",
        text: "I shouldn't answer from memory. I'll search the help pages, read the right one and quote it.",
      },
      {
        kind: "tool",
        title: "Use search_docs",
        text: "Searching for the exact words.",
        tool: "search_docs",
        args: { query: "refund window annual plans" },
      },
      {
        kind: "error",
        title: "No results",
        text: "Nothing matched. The help pages probably use different words. I'll try a wider search.",
        result: { results: [] },
      },
      {
        kind: "tool",
        title: "Try again: search_docs",
        text: "Trying more general words.",
        tool: "search_docs",
        args: { query: "refund policy yearly subscription" },
      },
      {
        kind: "observation",
        title: "Result",
        text: "Found one good match.",
        result: { results: [{ id: "billing-refunds", title: "Refunds and cancellations" }] },
      },
      {
        kind: "tool",
        title: "Use read_doc",
        text: "Opening the refunds page.",
        tool: "read_doc",
        args: { id: "billing-refunds" },
      },
      {
        kind: "observation",
        title: "Result",
        text: "Found the policy.",
        result: { excerpt: "Annual plans can be refunded in full within 30 days of purchase. Monthly plans are not refundable." },
      },
      {
        kind: "answer",
        title: "Final answer",
        text: "Annual plans can be refunded in full within 30 days of purchase (source: \"Refunds and cancellations\"). Monthly plans aren't refundable.",
      },
    ],
  },
];

export const AGENT_SIMULATOR_KEYWORDS = [
  "AI Agents Explained",
  "Tool Calling",
  "Function Calling",
  "Agent Loop",
  "ReAct Agent",
  "AI Agent Error Handling",
  "LLM Tools",
  "Agentic AI",
  "AI Agent Simulator",
  "AI Engineering",
];
