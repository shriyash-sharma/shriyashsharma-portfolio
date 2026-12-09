"use client";

import { usePathname } from "next/navigation";
import { getPathLocale, localizePath } from "@/lib/i18n/config";
import { aiLabTools } from "@/lib/ai-lab/tools";
import { ComingSoonItem, ToolCard } from "./tool-card";

/**
 * Renders the live tools as a numbered learning path, then the roadmap
 * (coming-soon tools) as a compact list below it.
 */
export function ToolGrid() {
  const locale = getPathLocale(usePathname());
  const available = aiLabTools
    .filter((tool) => tool.status === "available")
    .sort((a, b) => (a.step ?? 99) - (b.step ?? 99));
  const comingSoon = aiLabTools.filter((tool) => tool.status === "coming-soon");

  return (
    <div className="flex flex-col gap-8">
      <div className="grid gap-4 sm:grid-cols-2">
        {available.map((tool, index) => (
          <ToolCard
            key={tool.slug}
            tool={tool}
            href={tool.href ? localizePath(tool.href, locale) : "#"}
            isStart={index === 0}
          />
        ))}
      </div>

      {comingSoon.length ? (
        <div className="flex flex-col gap-3">
          <h3 className="text-[12px] font-medium uppercase tracking-[0.12em] text-[var(--color-secondary)]">
            In the works
          </h3>
          <ul className="grid gap-2 sm:grid-cols-3">
            {comingSoon.map((tool) => (
              <ComingSoonItem key={tool.slug} tool={tool} />
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
