import type { Metadata } from "next";
import { Settings } from "lucide-react";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { PageShell } from "@/components/layout/page-shell";
import {
  Callout,
  ClaudeCodeConfigBuilder,
  CodeBlock,
  FaqList,
  LearnHeader,
  LearnPageBody,
  RelatedLinks,
  Topic,
} from "@/features/ai-lab-learn";
import { CLAUDE_HUB_PATH, getLearnPage } from "@/lib/ai-lab-learn/pages";
import { learnMetadata, learnPageJsonLd } from "@/lib/ai-lab-learn/seo";

const PAGE = getLearnPage("/ai-lab/building-with-claude/claude-code-setup");

export const metadata: Metadata = learnMetadata(PAGE);

const FAQ = [
  {
    question: "Where does CLAUDE.md go?",
    answer:
      "For a project, put it at the root as ./CLAUDE.md or inside .claude/CLAUDE.md, and commit it so your team shares it. Personal instructions for all your projects go in ~/.claude/CLAUDE.md. Private notes for one project can go in CLAUDE.local.md, which you keep out of git.",
  },
  {
    question: "How long should CLAUDE.md be?",
    answer:
      "Short. The Claude Code docs suggest aiming for under about 200 lines, because the whole file is loaded every session. Put rules that only matter for part of the code in path-specific rule files instead.",
  },
  {
    question: "What is the difference between a hook and a permission rule?",
    answer:
      "A permission rule is a simple allow, ask or deny list for tools. A hook runs your own script at a set moment, so it can make smarter checks, like blocking one dangerous command pattern or formatting a file after an edit.",
  },
  {
    question: "Which settings file wins if two disagree?",
    answer:
      "Roughly: managed settings from your organization come first, then command-line options, then .claude/settings.local.json, then .claude/settings.json, then your user settings. Run /status inside Claude Code to see which files are in use.",
  },
];

const SETTINGS_FILES = `~/.claude/settings.json          # you, in every project
.claude/settings.json            # the project, shared with your team (commit it)
.claude/settings.local.json      # you, in this project only (keep out of git)`;

export default function ClaudeCodeSetupPage() {
  return (
    <>
      <JsonLdScript data={learnPageJsonLd(PAGE, FAQ)} />
      <PageShell>
        <LearnPageBody
          header={
            <LearnHeader
              icon={Settings}
              badge="Building with Claude · Part 2"
              backHref={CLAUDE_HUB_PATH}
              backLabel="Building with Claude"
              title="Claude Code setup: CLAUDE.md, hooks and permissions"
              intro={
                <p>
                  Claude Code is an AI agent that works inside your code project. It reads
                  files, runs commands and makes changes. Three things shape how it behaves:
                  a CLAUDE.md file, hooks and permission rules. Here is what each one does, plus
                  a builder that writes starter files for you.
                </p>
              }
            />
          }
        >
          <Callout title="In one line">
            <p>
              CLAUDE.md tells Claude how your project works. Permission rules say what it may
              do. Hooks run your own scripts at set moments to enforce the rules that must
              never be broken.
            </p>
          </Callout>

          <Topic title="CLAUDE.md: notes Claude reads every time">
            <p>
              CLAUDE.md is a plain Markdown file. Claude Code loads it at the start of every
              session, so you don&apos;t have to repeat yourself. Good things to put in it:
            </p>
            <ul className="list-disc pl-5">
              <li>How to install, run, test and lint the project.</li>
              <li>Coding rules your team follows.</li>
              <li>Things Claude can&apos;t learn from the code, like why a folder is set up a certain way.</li>
            </ul>
            <p>
              Keep it short and specific. &ldquo;Run npm run test before you finish&rdquo; works better
              than &ldquo;write good code&rdquo;. You can run <code>/init</code> in Claude Code to
              create a first version from your codebase, then trim it.
            </p>
            <p>
              Remember that CLAUDE.md is guidance. Claude tries to follow it, but it is not a
              lock. For rules that must always hold, use permissions or hooks.
            </p>
          </Topic>

          <Topic title="Permission rules: what Claude may do">
            <p>
              Permission rules live in a settings file. Each rule names a tool, and sometimes
              what it acts on, like <code>Bash(npm run lint)</code> or <code>Read(./.env)</code>.
              Rules go into one of three lists:
            </p>
            <ul className="list-disc pl-5">
              <li><strong>allow:</strong> Claude can do it without asking.</li>
              <li><strong>ask:</strong> Claude must ask you first.</li>
              <li><strong>deny:</strong> Claude can&apos;t do it at all.</li>
            </ul>
            <p>Settings can live in a few places, depending on who they are for:</p>
            <CodeBlock label="where settings files live" code={SETTINGS_FILES} />
          </Topic>

          <Topic title="Hooks: your scripts, run at set moments">
            <p>
              A hook is a command that Claude Code runs on its own when something happens. For
              example, <strong>PreToolUse</strong> runs just before a tool runs, and{" "}
              <strong>PostToolUse</strong> runs just after. There are others, like when a
              session starts or when Claude finishes a reply.
            </p>
            <p>
              Claude Code sends the hook details as JSON, such as the command it is about to run.
              Your script checks them and answers with an exit code. Exit code 0 means go ahead.
              Exit code 2 means block it, and whatever your script printed to stderr is sent back
              to Claude as the reason.
            </p>
            <p>
              Because a hook is real code, it always runs. That makes hooks the right place for
              hard rules, like &ldquo;never run rm -rf&rdquo; or &ldquo;always format a file after
              editing it&rdquo;.
            </p>
          </Topic>

          <Topic title="Build your starter files">
            <p>
              Fill in your project details and pick the rules you want. The builder writes the
              files for you. Nothing leaves your browser.
            </p>
          </Topic>
          <ClaudeCodeConfigBuilder />

          <FaqList items={FAQ} />

          <RelatedLinks
            items={[
              {
                href: "/ai-lab/building-with-claude/multi-agent-patterns",
                title: "Agents and multi-agent patterns",
                description: "How agent loops work, and how subagents share the load.",
              },
              {
                href: "/ai-lab/building-with-claude/tool-design-and-mcp",
                title: "Tools and MCP",
                description: "How to connect Claude to other tools and data.",
              },
              {
                href: "/ai-lab/building-with-claude/prompt-caching-and-compaction",
                title: "Context management",
                description: "Why long sessions get compacted, and what that means for you.",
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
