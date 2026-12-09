import type { Metadata } from "next";
import { Braces } from "lucide-react";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import {
  Callout,
  FaqList,
  LearnHeader,
  LearnPageBody,
  RelatedLinks,
  StructuredOutputValidator,
  TextLink,
  Topic,
} from "@/features/ai-lab-learn";
import { CLAUDE_HUB_PATH, getLearnPage } from "@/lib/ai-lab-learn/pages";
import { learnMetadata, learnPageJsonLd } from "@/lib/ai-lab-learn/seo";

const PAGE = getLearnPage("/ai-lab/building-with-claude/structured-output");

export const metadata: Metadata = learnMetadata(PAGE);

const FAQ = [
  {
    question: "What is structured output?",
    answer:
      "It means getting a model to reply in a fixed format, usually JSON that matches a schema you define, so your code can read the reply without guessing.",
  },
  {
    question: "Is asking for JSON in the prompt enough?",
    answer:
      "It often works, but not every time. The model may add a friendly sentence, skip a field or use the wrong type. Structured output features in the API make the reply follow your schema, which is safer for code that depends on it.",
  },
  {
    question: "Does a valid schema mean the answer is correct?",
    answer:
      "No. A schema checks the shape, not the facts. A reply can be perfectly shaped and still wrong, so add your own checks for values that matter.",
  },
  {
    question: "What is strict tool use?",
    answer:
      "When a model calls a tool, it fills in the tool's inputs. Strict mode makes those inputs follow the tool's input schema exactly, so your code gets the types it expects.",
  },
];

export default function StructuredOutputPage() {
  return (
    <>
      <JsonLdScript data={learnPageJsonLd(PAGE, FAQ)} />
      <PageShell>
        <LearnPageBody
          header={
            <LearnHeader
              icon={Braces}
              badge="Building with Claude · Part 3"
              backHref={CLAUDE_HUB_PATH}
              backLabel="Building with Claude"
              title="Prompting for structured output with JSON schema"
              intro={
                <p>
                  People are happy to read a chatty answer. Code is not. When your app needs to
                  use what the model says, you want the reply in a fixed shape every time. This
                  page shows how, with a checker you can try in your browser.
                </p>
              }
            />
          }
        >
          <Callout title="In one line">
            <p>
              Describe the shape you want with a JSON schema, ask the model to follow it, and
              check the reply before your code uses it.
            </p>
          </Callout>

          <Topic title="Clear prompts come first">
            <p>
              Good structured output starts with a good prompt. A few habits help a lot:
            </p>
            <ul className="list-disc pl-5">
              <li>Say what the job is and who the result is for.</li>
              <li>Give one or two examples of a good reply.</li>
              <li>Say what to do when information is missing, like &ldquo;use null&rdquo;.</li>
              <li>Ask for the format you need, and only that format.</li>
            </ul>
            <p>
              The{" "}
              <TextLink href="/ai-lab/prompt-engineering-lab">Prompt Engineering Lab</TextLink>{" "}
              shows how each of these changes a reply.
            </p>
          </Topic>

          <Topic title="What JSON and JSON schema are">
            <p>
              <strong>JSON</strong> is a simple text format for data, like{" "}
              <code>{`{"name": "Asha", "seats": 5}`}</code>. Almost every programming language can
              read it.
            </p>
            <p>
              A <strong>JSON schema</strong> is a description of what the JSON should look like.
              It lists the fields, the type of each field, which ones are required, and which
              values are allowed. Your code can use it to check a reply in one step.
            </p>
          </Topic>

          <Topic title="Three ways to get clean JSON">
            <ol className="list-decimal pl-5">
              <li>
                <strong>Ask in the prompt.</strong> Simple, and fine for prototypes. But now and
                then the model adds text around the JSON or forgets a field.
              </li>
              <li>
                <strong>Use the API&apos;s structured output feature.</strong> You pass your schema
                with the request, and the reply is held to it. In the Claude API this is the JSON
                output format option. Check the docs for which schema features are supported.
              </li>
              <li>
                <strong>Use a tool with a strict input schema.</strong> If the model is calling a
                tool anyway, strict tool use makes its inputs match the tool&apos;s schema.
              </li>
            </ol>
            <p>
              Whichever you pick, still check the result. A schema guards the shape. Only your own
              checks can guard the meaning.
            </p>
          </Topic>

          <Topic title="Try the checker">
            <p>
              Pick a sample reply. Some are good, some have the mistakes you see in real life.
              You can also edit the schema or the reply and see the result change.
            </p>
          </Topic>
          <StructuredOutputValidator />

          <Topic title="When a check fails">
            <p>
              If a reply fails your check, you have options. You can send the errors back to the
              model and ask it to fix them. You can fall back to a safe default. Or you can stop
              and show a clear error. Don&apos;t let a bad reply slip quietly into your database.
            </p>
          </Topic>

          <FaqList items={FAQ} />

          <RelatedLinks
            items={[
              {
                href: "/ai-lab/building-with-claude/tool-design-and-mcp",
                title: "Tools and MCP",
                description: "Tools use schemas too. Learn to describe them well.",
              },
              {
                href: "/ai-lab/prompt-engineering-lab",
                title: "Prompt Engineering Lab",
                description: "Compare the same prompt with roles, examples and format rules.",
              },
              {
                href: "/ai-lab/building-with-claude/multi-agent-patterns",
                title: "Agents and multi-agent patterns",
                description: "Why subagents should hand back short, structured results.",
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
