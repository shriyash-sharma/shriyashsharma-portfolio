import type { Metadata } from "next";
import { Network } from "lucide-react";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import {
  Callout,
  CodeBlock,
  FaqList,
  LearnHeader,
  LearnPageBody,
  MultiAgentPatterns,
  RelatedLinks,
  TextLink,
  Topic,
} from "@/features/ai-lab-learn";
import { CLAUDE_HUB_PATH, getLearnPage } from "@/lib/ai-lab-learn/pages";
import { learnMetadata, learnPageJsonLd } from "@/lib/ai-lab-learn/seo";

const PAGE = getLearnPage("/ai-lab/building-with-claude/multi-agent-patterns");

export const metadata: Metadata = learnMetadata(PAGE);

const FAQ = [
  {
    question: "What is the difference between an agent and a chatbot?",
    answer:
      "A chatbot answers one message at a time. An agent works in a loop: it can call tools, look at the results and take several steps on its own until a task is done.",
  },
  {
    question: "When should I use more than one agent?",
    answer:
      "When the task has parts that can be done on their own, or when one agent's context window would fill up with too much detail. If one agent with good tools can do the job, keep it simple.",
  },
  {
    question: "What is a subagent?",
    answer:
      "A helper agent that a main agent hands a piece of work to. It starts with a fresh context window, does its part, and sends back a short summary. In Claude Code you can define your own subagents with their own instructions and tools.",
  },
  {
    question: "How do I stop an agent from running forever?",
    answer:
      "Give the loop a maximum number of steps, a clear definition of done, and a check that stops when the same action keeps failing. For risky actions, ask a person to approve first.",
  },
];

const LOOP_CODE = `// The basic agent loop, in plain pseudo-code
messages = [task]
for step in 1..MAX_STEPS:
    reply = model(messages, tools)
    if reply has no tool call:
        return reply            // the model says it is done
    result = run_tool(reply.tool_call)   // your code runs the tool
    messages += [reply, result]          // the model sees what happened
stop("Too many steps")                   // safety limit`;

export default function MultiAgentPatternsPage() {
  return (
    <>
      <JsonLdScript data={learnPageJsonLd(PAGE, FAQ)} />
      <PageShell>
        <LearnPageBody
          header={
            <LearnHeader
              icon={Network}
              badge="Building with Claude · Part 1"
              backHref={CLAUDE_HUB_PATH}
              backLabel="Building with Claude"
              title="Agents and multi-agent patterns, explained with diagrams"
              intro={
                <p>
                  An agent is a model that can take several steps on its own. Sometimes one
                  agent is enough. Sometimes you want a few of them working together. This page
                  shows the common setups and when each one makes sense.
                </p>
              }
            />
          }
        >
          <Callout title="In one line">
            <p>
              An agent is a model in a loop with tools. Multi-agent patterns are ways to split
              a big job across several of those loops.
            </p>
          </Callout>

          <Topic title="What makes something an agent">
            <p>
              A normal model call is one question and one answer. An agent keeps going. It gets
              a goal and a set of <strong>tools</strong>. A tool is a function your code can run
              for the model, like &ldquo;search the docs&rdquo; or &ldquo;read a file&rdquo;.
            </p>
            <p>
              The model decides which tool to call. Your code runs it and sends back the
              result. The model reads it and picks the next step. This repeats until the model
              decides the task is done.
            </p>
            <CodeBlock label="agent loop" code={LOOP_CODE} />
            <p>
              Notice who does what. The model only <em>asks</em> for a tool. Your code decides
              whether to run it. That is where you add limits and safety checks.
            </p>
          </Topic>

          <Topic title="Pick a pattern">
            <p>
              Click through the patterns below. Each diagram shows who talks to whom. Blue boxes
              are agents, purple is a lead that coordinates, green is a tool, and amber is a
              check or a decision.
            </p>
          </Topic>
          <MultiAgentPatterns />

          <Topic title="Start with one agent">
            <p>
              More agents is not automatically better. Each extra agent adds model calls, cost
              and more places for things to go wrong. A good rule: build one agent with good
              tools first. Split the work only when you can point to a clear reason, like:
            </p>
            <ul className="list-disc pl-5">
              <li>The context window keeps filling up with detail the main task doesn&apos;t need.</li>
              <li>Parts of the work are independent and could run at the same time.</li>
              <li>Different parts need very different instructions or tools.</li>
            </ul>
          </Topic>

          <Topic title="Passing work between agents">
            <p>
              A subagent does not see the lead agent&apos;s conversation. It only sees the brief
              you give it. So write that brief like a note to a new teammate: the goal, what is
              already known, what to return, and when to stop.
            </p>
            <p>
              Ask subagents to send back short, structured results rather than everything they
              read. That keeps the lead agent&apos;s context clean. The{" "}
              <TextLink href="/ai-lab/building-with-claude/structured-output">structured output</TextLink>{" "}
              page shows how.
            </p>
          </Topic>

          <Topic title="Keeping agents safe">
            <ul className="list-disc pl-5">
              <li><strong>Cap the steps.</strong> Every loop needs a maximum.</li>
              <li><strong>Give the fewest tools that work.</strong> An agent can&apos;t misuse a tool it doesn&apos;t have.</li>
              <li><strong>Ask before risky actions.</strong> Sending email, deleting data or spending money should need a person&apos;s OK.</li>
              <li><strong>Log every step.</strong> When something goes wrong, you want to see the exact tool calls.</li>
            </ul>
            <p>
              Claude Code has these controls built in through permission rules and hooks. See{" "}
              <TextLink href="/ai-lab/building-with-claude/claude-code-setup">Claude Code setup</TextLink>.
            </p>
          </Topic>

          <FaqList items={FAQ} />

          <RelatedLinks
            items={[
              {
                href: "/ai-lab/building-with-claude/tool-design-and-mcp",
                title: "Tools and MCP",
                description: "Write tool descriptions an agent can pick correctly.",
              },
              {
                href: "/ai-lab/building-with-claude/prompt-caching-and-compaction",
                title: "Context management",
                description: "Keep long agent runs cheap and inside the context window.",
              },
              {
                href: "/ai-lab/building-with-claude/claude-code-setup",
                title: "Claude Code setup",
                description: "CLAUDE.md, hooks and permissions for a coding agent.",
              },
              {
                href: CLAUDE_HUB_PATH,
                title: "Building with Claude",
                description: "All five parts of this guide.",
              },
            ]}
          />
        </LearnPageBody>
      </PageShell>
    </>
  );
}
