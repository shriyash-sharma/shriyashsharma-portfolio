"use client";

import { useMemo, useState } from "react";
import { Check, Copy } from "lucide-react";

/**
 * Pick a few options and get starter snippets for CLAUDE.md,
 * .claude/settings.json (permissions and hooks) and a hook script.
 * Everything is built from plain strings in the browser.
 */

type FileTab = "claude-md" | "settings" | "hook";

const STACKS = ["Next.js", "React", "TypeScript", "Python", "FastAPI", "Tailwind CSS"] as const;

type Options = {
  projectName: string;
  stack: string[];
  installCmd: string;
  devCmd: string;
  testCmd: string;
  lintCmd: string;
  ruleSmallCommits: boolean;
  ruleRunTests: boolean;
  ruleNoNewDeps: boolean;
  allowTest: boolean;
  allowLint: boolean;
  denyEnv: boolean;
  askPush: boolean;
  hookBlockRm: boolean;
  hookFormat: boolean;
};

const DEFAULTS: Options = {
  projectName: "my-app",
  stack: ["Next.js", "TypeScript", "Tailwind CSS"],
  installCmd: "npm install",
  devCmd: "npm run dev",
  testCmd: "npm run test",
  lintCmd: "npm run lint",
  ruleSmallCommits: true,
  ruleRunTests: true,
  ruleNoNewDeps: true,
  allowTest: true,
  allowLint: true,
  denyEnv: true,
  askPush: true,
  hookBlockRm: true,
  hookFormat: false,
};

function buildClaudeMd(o: Options) {
  const lines: string[] = [`# ${o.projectName || "Project"}`, ""];
  if (o.stack.length) {
    lines.push(`Built with ${o.stack.join(", ")}.`, "");
  }
  lines.push("## Commands", "");
  if (o.installCmd) lines.push(`- Install: \`${o.installCmd}\``);
  if (o.devCmd) lines.push(`- Run locally: \`${o.devCmd}\``);
  if (o.testCmd) lines.push(`- Test: \`${o.testCmd}\``);
  if (o.lintCmd) lines.push(`- Lint: \`${o.lintCmd}\``);
  const rules: string[] = [];
  if (o.ruleRunTests && o.testCmd) rules.push(`- Run \`${o.testCmd}\` after you change code, and fix failures before you finish.`);
  if (o.ruleSmallCommits) rules.push("- Keep each change small and focused on one thing.");
  if (o.ruleNoNewDeps) rules.push("- Ask before adding a new package.");
  if (rules.length) {
    lines.push("", "## How we work", "", ...rules);
  }
  lines.push("", "## Good to know", "", "- Add notes here that Claude can't figure out from the code, like why a folder is set up a certain way.");
  return lines.join("\n");
}

function buildSettings(o: Options) {
  const allow: string[] = [];
  const ask: string[] = [];
  const deny: string[] = [];
  if (o.allowTest && o.testCmd) allow.push(`Bash(${o.testCmd} *)`, `Bash(${o.testCmd})`);
  if (o.allowLint && o.lintCmd) allow.push(`Bash(${o.lintCmd})`);
  if (o.askPush) ask.push("Bash(git push *)");
  if (o.denyEnv) deny.push("Read(./.env)", "Read(./.env.*)");

  const settings: Record<string, unknown> = {};
  const permissions: Record<string, string[]> = {};
  if (allow.length) permissions.allow = allow;
  if (ask.length) permissions.ask = ask;
  if (deny.length) permissions.deny = deny;
  if (Object.keys(permissions).length) settings.permissions = permissions;

  const hooks: Record<string, unknown[]> = {};
  if (o.hookBlockRm) {
    hooks.PreToolUse = [
      {
        matcher: "Bash",
        hooks: [
          {
            type: "command",
            command: '"$CLAUDE_PROJECT_DIR"/.claude/hooks/block-rm.sh',
          },
        ],
      },
    ];
  }
  if (o.hookFormat) {
    hooks.PostToolUse = [
      {
        matcher: "Edit|Write",
        hooks: [
          {
            type: "command",
            command: "jq -r '.tool_input.file_path' | xargs npx prettier --write",
          },
        ],
      },
    ];
  }
  if (Object.keys(hooks).length) settings.hooks = hooks;
  return JSON.stringify(settings, null, 2);
}

const HOOK_SCRIPT = `#!/bin/bash
# Runs before every Bash command Claude wants to use.
# Claude Code sends details about the command as JSON on stdin.
COMMAND=$(jq -r '.tool_input.command')

if echo "$COMMAND" | grep -qE 'rm -rf'; then
  # Exit code 2 blocks the command. The message on stderr goes back to Claude.
  echo "Blocked: rm -rf is not allowed in this project. Delete files one by one, or ask the user." >&2
  exit 2
fi

# Exit code 0 lets the command run.
exit 0`;

export function ClaudeCodeConfigBuilder() {
  const [o, setO] = useState<Options>(DEFAULTS);
  const [tab, setTab] = useState<FileTab>("claude-md");
  const [copied, setCopied] = useState(false);

  const files = useMemo(() => {
    const list: Array<{ id: FileTab; name: string; where: string; content: string }> = [
      {
        id: "claude-md",
        name: "CLAUDE.md",
        where: "Put this at the root of your project and commit it, so your whole team shares it.",
        content: buildClaudeMd(o),
      },
      {
        id: "settings",
        name: ".claude/settings.json",
        where: "Shared project settings. Commit this file. Personal tweaks go in .claude/settings.local.json, which stays out of git.",
        content: buildSettings(o),
      },
    ];
    if (o.hookBlockRm) {
      list.push({
        id: "hook",
        name: ".claude/hooks/block-rm.sh",
        where: "The script the PreToolUse hook runs. Make it executable with chmod +x. It needs jq installed.",
        content: HOOK_SCRIPT,
      });
    }
    return list;
  }, [o]);

  const active = files.find((f) => f.id === tab) ?? files[0];

  function update<K extends keyof Options>(key: K, value: Options[K]) {
    setO((prev) => ({ ...prev, [key]: value }));
    setCopied(false);
  }

  function toggleStack(item: string) {
    setO((prev) => ({
      ...prev,
      stack: prev.stack.includes(item) ? prev.stack.filter((s) => s !== item) : [...prev.stack, item],
    }));
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(active.content);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  const input =
    "w-full rounded-md border border-[var(--color-border)] bg-[var(--color-background)] px-2.5 py-1.5 font-mono text-[12.5px] text-[var(--color-foreground)] focus:border-[var(--color-border-strong)] focus:outline-none";

  return (
    <div className="grid gap-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
      <div className="flex min-w-0 flex-col gap-4 text-[13px] text-[var(--color-secondary)]">
        <fieldset className="flex flex-col gap-2">
          <legend className="mb-1 text-[12px] font-medium uppercase tracking-[0.1em] text-[var(--color-muted)]">
            Your project
          </legend>
          <label className="flex flex-col gap-1">
            Name
            <input className={input} value={o.projectName} onChange={(e) => update("projectName", e.target.value)} />
          </label>
          <div className="flex flex-wrap gap-1.5" aria-label="Stack">
            {STACKS.map((item) => {
              const on = o.stack.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleStack(item)}
                  className={`rounded-full border px-2.5 py-1 text-[12px] ${
                    on
                      ? "border-[var(--color-foreground)] text-[var(--color-foreground)]"
                      : "border-[var(--color-border)] text-[var(--color-muted)]"
                  }`}
                >
                  {item}
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1">
              Install
              <input className={input} value={o.installCmd} onChange={(e) => update("installCmd", e.target.value)} />
            </label>
            <label className="flex flex-col gap-1">
              Run locally
              <input className={input} value={o.devCmd} onChange={(e) => update("devCmd", e.target.value)} />
            </label>
            <label className="flex flex-col gap-1">
              Test
              <input className={input} value={o.testCmd} onChange={(e) => update("testCmd", e.target.value)} />
            </label>
            <label className="flex flex-col gap-1">
              Lint
              <input className={input} value={o.lintCmd} onChange={(e) => update("lintCmd", e.target.value)} />
            </label>
          </div>
        </fieldset>

        <Group title="House rules (CLAUDE.md)">
          <Toggle checked={o.ruleRunTests} onChange={(v) => update("ruleRunTests", v)} label="Run the tests after every change" />
          <Toggle checked={o.ruleSmallCommits} onChange={(v) => update("ruleSmallCommits", v)} label="Keep changes small" />
          <Toggle checked={o.ruleNoNewDeps} onChange={(v) => update("ruleNoNewDeps", v)} label="Ask before adding packages" />
        </Group>

        <Group title="Permissions (settings.json)">
          <Toggle checked={o.allowTest} onChange={(v) => update("allowTest", v)} label="Let Claude run tests without asking" />
          <Toggle checked={o.allowLint} onChange={(v) => update("allowLint", v)} label="Let Claude run the linter without asking" />
          <Toggle checked={o.askPush} onChange={(v) => update("askPush", v)} label="Always ask before git push" />
          <Toggle checked={o.denyEnv} onChange={(v) => update("denyEnv", v)} label="Never read .env files" />
        </Group>

        <Group title="Hooks (settings.json)">
          <Toggle checked={o.hookBlockRm} onChange={(v) => update("hookBlockRm", v)} label="Block rm -rf before it runs" />
          <Toggle checked={o.hookFormat} onChange={(v) => update("hookFormat", v)} label="Run Prettier after Claude edits a file" />
        </Group>
      </div>

      <div className="flex min-w-0 flex-col gap-2">
        <div role="tablist" aria-label="Generated files" className="flex flex-wrap gap-1.5">
          {files.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={f.id === active.id}
              onClick={() => {
                setTab(f.id);
                setCopied(false);
              }}
              className={`rounded-md border px-2.5 py-1 font-mono text-[11.5px] ${
                f.id === active.id
                  ? "border-[var(--color-foreground)] text-[var(--color-foreground)]"
                  : "border-[var(--color-border)] text-[var(--color-muted)]"
              }`}
            >
              {f.name}
            </button>
          ))}
        </div>
        <p className="text-[12.5px] leading-relaxed text-[var(--color-secondary)]">{active.where}</p>
        <div className="relative min-w-0 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)]">
          <button
            type="button"
            onClick={copy}
            className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-1 text-[11.5px] text-[var(--color-secondary)] hover:text-[var(--color-foreground)]"
          >
            {copied ? <Check size={12} /> : <Copy size={12} />}
            {copied ? "Copied" : "Copy"}
          </button>
          <pre className="max-h-[460px] overflow-auto p-3 pt-10 font-mono text-[12px] leading-relaxed text-[var(--color-foreground)]">
            <code>{active.content}</code>
          </pre>
        </div>
        <p className="text-[12px] leading-relaxed text-[var(--color-muted)]">
          These are starting points. Read them before you use them, and check the
          Claude Code docs for the full list of options.
        </p>
      </div>
    </div>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-1.5">
      <legend className="mb-1 text-[12px] font-medium uppercase tracking-[0.1em] text-[var(--color-muted)]">
        {title}
      </legend>
      {children}
    </fieldset>
  );
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-4 w-4 shrink-0"
      />
      <span>{label}</span>
    </label>
  );
}
