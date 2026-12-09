import type { Metadata } from "next";
import { Timer } from "lucide-react";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import {
  Callout,
  CompactionDemo,
  FaqList,
  LearnHeader,
  LearnPageBody,
  PromptCachingDemo,
  RelatedLinks,
  TextLink,
  Topic,
} from "@/features/ai-lab-learn";
import { CLAUDE_HUB_PATH, getLearnPage } from "@/lib/ai-lab-learn/pages";
import { learnMetadata, learnPageJsonLd } from "@/lib/ai-lab-learn/seo";

const PAGE = getLearnPage("/ai-lab/building-with-claude/prompt-caching-and-compaction");

export const metadata: Metadata = learnMetadata(PAGE);

const FAQ = [
  {
    question: "How long does a prompt cache last?",
    answer:
      "In the Claude API the default is about 5 minutes, and each time the cache is used, the timer starts again. A longer 1-hour option exists at a higher write price. Check the docs for current details.",
  },
  {
    question: "Why did my prompt not get cached?",
    answer:
      "Common reasons: the start of the prompt changed, even by one character; the cached part was shorter than the model's minimum; or too much time passed between requests. The API response shows how many tokens were written to and read from the cache.",
  },
  {
    question: "Does compaction lose information?",
    answer:
      "It can. A summary keeps the main points but drops detail. Keep must-know facts in your instructions or in a file the agent can read again, instead of relying on old chat turns.",
  },
  {
    question: "Is compaction the same as context editing?",
    answer:
      "They are related. Compaction replaces old turns with a written summary. Context editing removes specific things by rule, like old tool results, without writing a summary.",
  },
];

export default function PromptCachingAndCompactionPage() {
  return (
    <>
      <JsonLdScript data={learnPageJsonLd(PAGE, FAQ)} />
      <PageShell>
        <LearnPageBody
          header={
            <LearnHeader
              icon={Timer}
              badge="Building with Claude · Part 5"
              backHref={CLAUDE_HUB_PATH}
              backLabel="Building with Claude"
              title="Prompt caching and context compaction, explained"
              intro={
                <p>
                  Long prompts cost money, and long chats run out of room. Prompt caching helps
                  with the first problem. Compaction helps with the second. Both are about
                  managing the model&apos;s context, which is everything it reads in one request.
                </p>
              }
            />
          }
        >
          <Callout title="In one line">
            <p>
              Caching reuses the part of your prompt that stays the same. Compaction swaps old
              chat history for a short summary.
            </p>
          </Callout>

          <Topic title="Prompt caching: pay less for the part that repeats">
            <p>
              Many apps send the same long start with every request: instructions, a list of
              tools, maybe a whole document. Only the question at the end changes. Without
              caching, the model processes that long start from scratch every time.
            </p>
            <p>
              With prompt caching, the first request saves the processed start. Later requests
              that begin with exactly the same text reuse it. That is faster, and reading from the
              cache costs much less than the normal price. Writing to the cache costs a little more
              than normal, so caching pays off when the same start is reused.
            </p>
            <p>A few rules to know, from the Claude API docs:</p>
            <ul className="list-disc pl-5">
              <li>
                <strong>It matches from the start.</strong> The cached part is everything up to a
                point you mark. If anything before that point changes, the cache misses. So put the
                parts that never change first and the changing parts last.
              </li>
              <li>
                <strong>It expires.</strong> The default lifetime is about 5 minutes, refreshed each
                time it is used. A longer option exists.
              </li>
              <li>
                <strong>Short prompts don&apos;t qualify.</strong> There is a minimum length, which
                depends on the model.
              </li>
            </ul>
          </Topic>

          <PromptCachingDemo />

          <Topic title="Compaction: keep long chats going">
            <p>
              Every turn of a chat adds to the{" "}
              <TextLink href="/ai-lab/learn/context-window-vs-rag">context window</TextLink>. Agents
              that call many tools fill it even faster. Sooner or later, it runs out.
            </p>
            <p>
              Compaction handles this. When the conversation gets close to the limit, the older
              part is replaced by a short summary written by the model. The most recent turns stay
              word for word. The agent keeps going with much less to carry.
            </p>
            <p>
              Claude Code does this for long sessions, and the Claude API offers compaction too.
              A related tool, context editing, clears things like old tool results by rule instead
              of summarizing them.
            </p>
          </Topic>

          <CompactionDemo />

          <Topic title="Good habits for long-running agents">
            <ul className="list-disc pl-5">
              <li>Put stable content first and changing content last, so caching works.</li>
              <li>Keep tool results short. Return what the model needs, not everything.</li>
              <li>Save important facts somewhere the agent can read again, like a notes file.</li>
              <li>
                Hand big side tasks to{" "}
                <TextLink href="/ai-lab/building-with-claude/multi-agent-patterns">subagents</TextLink>,
                which have their own fresh context.
              </li>
            </ul>
          </Topic>

          <FaqList items={FAQ} />

          <RelatedLinks
            items={[
              {
                href: "/ai-lab/context-window-visualizer",
                title: "Context Window Visualizer",
                description: "Count tokens and see what happens when text outgrows the window.",
              },
              {
                href: "/ai-lab/learn/context-window-vs-rag",
                title: "Context window vs RAG",
                description: "Another way to keep prompts small: search first.",
              },
              {
                href: "/ai-lab/building-with-claude/multi-agent-patterns",
                title: "Agents and multi-agent patterns",
                description: "Why subagents help keep the main context clean.",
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
