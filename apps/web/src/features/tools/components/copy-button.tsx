"use client";

import { useEffect, useState } from "react";
import { Check, Copy } from "lucide-react";

import { cn } from "@/lib/utils/cn";

type CopyButtonProps = {
  text: string;
  label?: string;
  copiedLabel?: string;
  onCopied?: () => void;
  variant?: "primary" | "secondary";
  disabled?: boolean;
  className?: string;
};

export const TOOL_BUTTON_BASE =
  "inline-flex h-9 items-center justify-center gap-1.5 rounded-md px-3.5 text-[13px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";
export const TOOL_BUTTON_PRIMARY =
  "bg-[var(--color-foreground)] text-[var(--color-background)] hover:opacity-90";
export const TOOL_BUTTON_SECONDARY =
  "border border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-foreground)] hover:border-[var(--color-border-strong)]";

/** Copies text to the clipboard and confirms with a short "Copied" state. */
export function CopyButton({
  text,
  label = "Copy",
  copiedLabel = "Copied",
  onCopied,
  variant = "secondary",
  disabled,
  className,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Older browsers or blocked clipboard: fall back to a hidden textarea.
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
    setCopied(true);
    onCopied?.();
  }

  return (
    <button
      type="button"
      onClick={copy}
      disabled={disabled || !text}
      className={cn(
        TOOL_BUTTON_BASE,
        variant === "primary" ? TOOL_BUTTON_PRIMARY : TOOL_BUTTON_SECONDARY,
        className
      )}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  );
}
