import type { Metadata } from "next";
import { Wrench } from "lucide-react";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import {
  Callout,
  FaqList,
  LearnHeader,
  LearnPageBody,
  RelatedLinks,
  TextLink,
  ToolDescriptionLab,
  Topic,
} from "@/features/ai-lab-learn";
import { CLAUDE_HUB_PATH, getLearnPage } from "@/lib/ai-lab-learn/pages";
import { learnMetadata, learnPageJsonLd } from "@/lib/ai-lab-learn/seo";

const PAGE = getLearnPage("/ai-lab/building-with-claude/tool-design-and-mcp");

export const metadata: Metadata = learnMetadata(PAGE);

const FAQ = [
  {
    question: "What is MCP in simple terms?",
    answer:
      "MCP, the Model Context Protocol, is an open standard for connecting AI apps to tools and data. Think of it as a common plug. You build a connector once as an MCP server, and any app that supports MCP can use it.",
  },
  {
    question: "What can an MCP server offer?",
    answer:
      "Three main things: tools, which are actions the AI can ask to run; resources, which are data it can read, like files or database records; and prompts, which are reusable templates.",
  },
  {
    question: "Does the model run the tool itself?",
    answer:
      "No. The model only asks for a tool call with some inputs. The app runs the tool, through MCP or its own code, and sends the result back to the model.",
  },
  {
    question: "How many tools should I give an agent?",
    answer:
      "As few as do the job. Many similar tools make it harder for the model to pick the right one. If two tools overlap, merge them or make their descriptions say clearly when to use each.",
  },
];

export default function ToolDesignAndMcpPage() {
  return (
    <>
      <JsonLdScript data={learnPageJsonLd(PAGE, FAQ)} />
      <PageShell>
        <LearnPageBody
          header={
            <LearnHeader
              icon={Wrench}
              badge="Building with Claude · Part 4"
              backHref={CLAUDE_HUB_PATH}
              backLabel="Building with Claude"
              title="Tool design and MCP: write tool descriptions that work"
              intro={
                <p>
                  Tools let a model do things, like search, look up an order or save a file.
                  But the model only knows a tool through the words you write about it. This
                  page explains how tools and MCP work, and lets you score your own tool
                  description.
                </p>
              }
            />
          }
        >
          <Callout title="In one line">
            <p>
              A model picks tools by reading their names and descriptions. Clear descriptions
              lead to the right tool. Vague ones lead to guessing.
            </p>
          </Callout>

          <Topic title="How a model uses a tool">
            <p>
              You give the model a list of tools. Each tool has a <strong>name</strong>, a{" "}
              <strong>description</strong> and an <strong>input schema</strong>, which is a
              description of the inputs it takes, written in JSON schema.
            </p>
            <p>
              When the model thinks a tool will help, it replies with a tool call: the tool&apos;s
              name and the inputs. Your app runs the tool and sends back the result. The model then
              carries on. This is the heart of every{" "}
              <TextLink href="/ai-lab/building-with-claude/multi-agent-patterns">agent loop</TextLink>.
            </p>
          </Topic>

          <Topic title="What MCP adds">
            <p>
              Without a standard, every app has to write its own code to connect to every tool.
              The <strong>Model Context Protocol (MCP)</strong> is an open standard that fixes
              that. A connector is built once as an <strong>MCP server</strong>, and any AI app
              that supports MCP can use it.
            </p>
            <ul className="list-disc pl-5">
              <li>
                <strong>Host:</strong> the AI app you use, like Claude Code or Claude Desktop.
              </li>
              <li>
                <strong>Client:</strong> the part of the host that keeps a connection to one server.
                The host makes one client per server.
              </li>
              <li>
                <strong>Server:</strong> the program that offers tools, resources and prompts. It
                can run on your own computer or on the web.
              </li>
            </ul>
            <p>
              Servers can offer <strong>tools</strong> (actions), <strong>resources</strong> (data
              to read) and <strong>prompts</strong> (reusable templates). The app asks each server
              what it offers, then shows the tools to the model. Tool descriptions matter just as
              much here as anywhere else.
            </p>
          </Topic>

          <Topic title="What a good tool description says">
            <ul className="list-disc pl-5">
              <li><strong>What it does</strong>, starting with a verb.</li>
              <li><strong>When to use it</strong>, in terms of what the user asks for.</li>
              <li><strong>When not to use it</strong>, especially if another tool is close.</li>
              <li><strong>What comes back</strong>, so the model knows what to expect.</li>
              <li><strong>Each input explained</strong>, with its format and an example.</li>
            </ul>
            <p>
              Write it like a note to a smart new teammate who has never seen your system. If they
              would have to guess, so will the model.
            </p>
          </Topic>

          <Topic title="Score your tool description">
            <p>
              Load the weak example, then the strong one, and compare. Then try your own. The
              checks are simple rules that look for plain signals in your text.
            </p>
          </Topic>
          <ToolDescriptionLab />

          <Topic title="A few more tips">
            <ul className="list-disc pl-5">
              <li>Return short, useful results. A tool that dumps a whole web page fills the context window.</li>
              <li>Return clear error messages, like &ldquo;Order ID not found. IDs look like ORD-1234.&rdquo; The model can use them to fix its next try.</li>
              <li>Use names that group well, like <code>orders_search</code> and <code>orders_get</code>.</li>
              <li>Test with real requests and watch which tool the model picks.</li>
            </ul>
          </Topic>

          <FaqList items={FAQ} />

          <RelatedLinks
            items={[
              {
                href: "/ai-lab/building-with-claude/structured-output",
                title: "Prompting and structured output",
                description: "Input schemas are JSON schemas. Learn to write and check them.",
              },
              {
                href: "/ai-lab/building-with-claude/multi-agent-patterns",
                title: "Agents and multi-agent patterns",
                description: "See where tools fit in the agent loop.",
              },
              {
                href: "/ai-lab/building-with-claude/claude-code-setup",
                title: "Claude Code setup",
                description: "Control which tools Claude Code may use with permission rules.",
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
