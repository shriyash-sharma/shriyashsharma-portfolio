"use client";

import * as React from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  Boxes,
  GitCompareArrows,
  Layers,
  Plus,
  Search,
  Sparkles,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import {
  CATEGORY_COLORS,
  CATEGORY_LABELS,
  EMBEDDING_CATEGORIES,
  EMBEDDING_DATA_BOUNDS,
  EMBEDDING_EXTRA_CONCEPTS,
  EMBEDDING_VISUALIZER_DATA,
  farthestConcepts,
  nearestNeighbors,
  projectionSimilarity,
  similarityLabel,
  type EmbeddingCategory,
  type EmbeddingConcept,
  type ExtraConcept,
} from "@/lib/ai-lab/embedding-visualizer";

const SVG_SIZE = 100;
const PADDING = 10;
const MIN_SCALE = 0.6;
const MAX_SCALE = 3.5;
const NEUTRAL_DOT = "#9a9a9a";

function toSvgCoords(x: number, y: number): { cx: number; cy: number } {
  const rangeX = EMBEDDING_DATA_BOUNDS.maxX - EMBEDDING_DATA_BOUNDS.minX;
  const rangeY = EMBEDDING_DATA_BOUNDS.maxY - EMBEDDING_DATA_BOUNDS.minY;
  const cx =
    PADDING +
    ((x - EMBEDDING_DATA_BOUNDS.minX) / rangeX) * (SVG_SIZE - PADDING * 2);
  const cy =
    SVG_SIZE -
    PADDING -
    ((y - EMBEDDING_DATA_BOUNDS.minY) / rangeY) * (SVG_SIZE - PADDING * 2);
  return { cx, cy };
}

function formatPercent(score: number): string {
  return `${Math.round(score * 100)}%`;
}

const DEFAULT_SELECTED = EMBEDDING_VISUALIZER_DATA[0]; // Dog
const DEFAULT_COMPARE =
  EMBEDDING_VISUALIZER_DATA.find((item) => item.text === "Car") ??
  EMBEDDING_VISUALIZER_DATA[1];

export function EmbeddingVisualizer() {
  const [added, setAdded] = React.useState<ExtraConcept[]>([]);
  const [selected, setSelected] = React.useState<EmbeddingConcept>(DEFAULT_SELECTED);
  const [compareWith, setCompareWith] = React.useState<EmbeddingConcept>(DEFAULT_COMPARE);
  const [hovered, setHovered] = React.useState<EmbeddingConcept | null>(null);
  const [activeCategories, setActiveCategories] = React.useState<
    Set<EmbeddingCategory>
  >(() => new Set(EMBEDDING_CATEGORIES));
  const [showColors, setShowColors] = React.useState(true);
  const [showAllLabels, setShowAllLabels] = React.useState(false);
  const [newWord, setNewWord] = React.useState("");
  const [addMessage, setAddMessage] = React.useState<string | null>(null);
  const [view, setView] = React.useState({ scale: 1, tx: 0, ty: 0 });
  const [isPanning, setIsPanning] = React.useState(false);
  const panStart = React.useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const svgRef = React.useRef<SVGSVGElement>(null);

  const allConcepts = React.useMemo(
    () => [...EMBEDDING_VISUALIZER_DATA, ...added],
    [added]
  );
  const visibleConcepts = React.useMemo(
    () => allConcepts.filter((item) => activeCategories.has(item.category)),
    [allConcepts, activeCategories]
  );
  const neighbors = React.useMemo(
    () => nearestNeighbors(selected, 4, visibleConcepts),
    [selected, visibleConcepts]
  );
  const farthest = React.useMemo(
    () => farthestConcepts(selected, 2, visibleConcepts),
    [selected, visibleConcepts]
  );
  const comparisonScore = projectionSimilarity(selected, compareWith);
  const comparisonTier = similarityLabel(comparisonScore);
  const selectedExtra = added.find((item) => item.text === selected.text);
  const remainingExtras = EMBEDDING_EXTRA_CONCEPTS.filter(
    (extra) => !added.some((item) => item.text === extra.text)
  );

  const toggleCategory = React.useCallback((category: EmbeddingCategory) => {
    setActiveCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) {
        if (next.size === 1) return prev;
        next.delete(category);
      } else {
        next.add(category);
      }
      return next;
    });
  }, []);

  const zoomBy = React.useCallback((factor: number) => {
    setView((prev) => ({
      ...prev,
      scale: Math.min(MAX_SCALE, Math.max(MIN_SCALE, prev.scale * factor)),
    }));
  }, []);

  const selectConcept = React.useCallback((concept: EmbeddingConcept) => {
    setSelected(concept);
    setCompareWith((prev) =>
      prev.text === concept.text ? DEFAULT_SELECTED : prev
    );
  }, []);

  function addWord(raw: string) {
    const word = raw.trim();
    if (!word) return;
    const existing = allConcepts.find(
      (item) => item.text.toLowerCase() === word.toLowerCase()
    );
    if (existing) {
      setActiveCategories((prev) => new Set(prev).add(existing.category));
      selectConcept(existing);
      setAddMessage(`${existing.text} is already on the map — selected it for you.`);
      setNewWord("");
      return;
    }
    const extra = EMBEDDING_EXTRA_CONCEPTS.find(
      (item) => item.text.toLowerCase() === word.toLowerCase()
    );
    if (!extra) {
      setAddMessage(
        `This demo uses precomputed positions, so it can't place "${word}" yet. Try one of the suggested words.`
      );
      return;
    }
    setAdded((prev) => [...prev, extra]);
    setActiveCategories((prev) => new Set(prev).add(extra.category));
    setSelected(extra);
    setAddMessage(null);
    setNewWord("");
  }

  // Wheel zooms only with Ctrl/⌘ held, so normal scrolling still moves the
  // page. A native non-passive listener is needed so preventDefault() can stop
  // the browser's own page zoom on Ctrl + scroll.
  React.useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    const onWheel = (event: WheelEvent) => {
      if (!event.ctrlKey && !event.metaKey) return;
      event.preventDefault();
      zoomBy(event.deltaY > 0 ? 0.92 : 1.08);
    };
    svg.addEventListener("wheel", onWheel, { passive: false });
    return () => svg.removeEventListener("wheel", onWheel);
  }, [zoomBy]);

  function handlePointerDown(event: React.PointerEvent<SVGSVGElement>) {
    if (event.button !== 0 || view.scale === 1) return;
    setIsPanning(true);
    panStart.current = { x: event.clientX, y: event.clientY, tx: view.tx, ty: view.ty };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: React.PointerEvent<SVGSVGElement>) {
    if (!isPanning) return;
    const dx = event.clientX - panStart.current.x;
    const dy = event.clientY - panStart.current.y;
    setView((prev) => ({
      ...prev,
      tx: panStart.current.tx + dx,
      ty: panStart.current.ty + dy,
    }));
  }

  function handlePointerUp(event: React.PointerEvent<SVGSVGElement>) {
    if (!isPanning) return;
    setIsPanning(false);
    event.currentTarget.releasePointerCapture(event.pointerId);
  }

  const dotColor = (concept: EmbeddingConcept) =>
    showColors ? CATEGORY_COLORS[concept.category] : NEUTRAL_DOT;

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* Controls */}
      <Panel
        icon={Plus}
        title="Add a word and see where it lands"
        hint="Words with similar meaning land close together. Try an ambiguous one like Jaguar or Python."
      >
        <form
          className="flex flex-col gap-2 sm:flex-row"
          onSubmit={(event) => {
            event.preventDefault();
            addWord(newWord);
          }}
        >
          <input
            value={newWord}
            onChange={(event) => setNewWord(event.target.value)}
            list="embedding-extra-words"
            placeholder="Type a word, e.g. Puppy"
            aria-label="Word to add"
            className={cn(
              "h-10 min-w-0 flex-1 rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 text-[13.5px]",
              "text-[var(--color-foreground)] placeholder:text-[var(--color-muted)]",
              "focus-visible:border-[var(--color-border-strong)] focus-visible:outline-none"
            )}
          />
          <datalist id="embedding-extra-words">
            {remainingExtras.map((extra) => (
              <option key={extra.text} value={extra.text} />
            ))}
          </datalist>
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface-3)] px-4 text-[13px] font-medium text-[var(--color-foreground)] transition-colors hover:bg-[var(--color-surface-2)]"
          >
            <Plus size={14} />
            Add to map
          </button>
        </form>
        {remainingExtras.length ? (
          <div className="flex flex-wrap gap-1.5">
            {remainingExtras.map((extra) => (
              <button
                key={extra.text}
                type="button"
                onClick={() => addWord(extra.text)}
                className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2.5 py-1 text-[12px] text-[var(--color-secondary)] transition-colors hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]"
              >
                + {extra.text}
              </button>
            ))}
          </div>
        ) : null}
        {addMessage ? (
          <p className="text-[12.5px] text-[var(--color-secondary)]" aria-live="polite">
            {addMessage}
          </p>
        ) : null}
      </Panel>

      <div className="grid gap-4 lg:grid-cols-12">
        {/* Map */}
        <section className="flex flex-col gap-3 lg:col-span-7">
          <Panel
            icon={Boxes}
            title="The embedding map"
            hint="Each dot is a word. Click one to see its closest and farthest neighbours."
            action={
              <div className="flex items-center gap-1.5">
                <MiniButton onClick={() => zoomBy(1.15)} label="Zoom in">
                  <ZoomIn size={12} />
                </MiniButton>
                <MiniButton onClick={() => zoomBy(0.87)} label="Zoom out">
                  <ZoomOut size={12} />
                </MiniButton>
                <MiniButton onClick={() => setView({ scale: 1, tx: 0, ty: 0 })} label="Reset view">
                  Reset
                </MiniButton>
              </div>
            }
          >
            <div className="flex flex-wrap items-center gap-1.5">
              {EMBEDDING_CATEGORIES.map((category) => {
                const active = activeCategories.has(category);
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => toggleCategory(category)}
                    aria-pressed={active}
                    className={cn(
                      "rounded-full border px-2.5 py-1 text-[12px] transition-colors",
                      active
                        ? "border-[var(--color-border-strong)] bg-[var(--color-surface-3)] text-[var(--color-foreground)]"
                        : "border-[var(--color-border)] bg-[var(--color-background)] text-[var(--color-muted)]"
                    )}
                  >
                    <span
                      className="mr-1.5 inline-block h-2 w-2 rounded-full"
                      style={{ backgroundColor: showColors ? CATEGORY_COLORS[category] : NEUTRAL_DOT }}
                    />
                    {CATEGORY_LABELS[category]}
                  </button>
                );
              })}
            </div>

            <div className="relative overflow-hidden rounded-lg border border-[var(--color-border)] bg-[var(--color-background)]">
              <svg
                ref={svgRef}
                viewBox={`0 0 ${SVG_SIZE} ${SVG_SIZE}`}
                className={cn(
                  "aspect-square w-full select-none",
                  view.scale !== 1 && (isPanning ? "cursor-grabbing" : "cursor-grab")
                )}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerUp}
                role="img"
                aria-label="Embedding map: words placed by meaning, with similar words close together"
              >
                <g
                  transform={`translate(${view.tx / 4} ${view.ty / 4}) scale(${view.scale})`}
                  style={{ transformOrigin: "50px 50px" }}
                >
                  {[20, 40, 60, 80].map((pos) => (
                    <g key={pos} className="text-[var(--color-border)]">
                      <line x1={pos} y1={PADDING} x2={pos} y2={SVG_SIZE - PADDING} stroke="currentColor" strokeWidth={0.15} strokeDasharray="1 1" opacity={0.5} />
                      <line x1={PADDING} y1={pos} x2={SVG_SIZE - PADDING} y2={pos} stroke="currentColor" strokeWidth={0.15} strokeDasharray="1 1" opacity={0.5} />
                    </g>
                  ))}
                  {/* Lines from the selected word to its nearest neighbours */}
                  {neighbors.map((neighbor) => {
                    const from = toSvgCoords(selected.x, selected.y);
                    const to = toSvgCoords(neighbor.x, neighbor.y);
                    return (
                      <line
                        key={`link-${neighbor.text}`}
                        x1={from.cx}
                        y1={from.cy}
                        x2={to.cx}
                        y2={to.cy}
                        stroke="var(--color-foreground)"
                        strokeWidth={0.2}
                        opacity={0.45}
                      />
                    );
                  })}
                  {visibleConcepts.map((concept) => {
                    const { cx, cy } = toSvgCoords(concept.x, concept.y);
                    const isSelected = selected.text === concept.text;
                    const isHovered = hovered?.text === concept.text;
                    const isNeighbor = neighbors.some((n) => n.text === concept.text);
                    const isAdded = added.some((item) => item.text === concept.text);
                    const showLabel = showAllLabels || isSelected || isHovered || isNeighbor || isAdded;
                    const radius = isSelected ? 2.2 : isHovered ? 1.9 : 1.5;
                    return (
                      <g key={concept.text}>
                        {isAdded ? (
                          <circle cx={cx} cy={cy} r={3} fill="none" stroke="var(--color-foreground)" strokeWidth={0.3} strokeDasharray="0.8 0.6" />
                        ) : null}
                        <circle
                          cx={cx}
                          cy={cy}
                          r={radius}
                          fill={dotColor(concept)}
                          stroke={isSelected ? "var(--color-foreground)" : "transparent"}
                          strokeWidth={0.5}
                          className="transition-all duration-150"
                          onMouseEnter={() => setHovered(concept)}
                          onMouseLeave={() => setHovered(null)}
                          onClick={(event) => {
                            event.stopPropagation();
                            selectConcept(concept);
                          }}
                          style={{ cursor: "pointer" }}
                        />
                        {showLabel ? (
                          <text
                            x={cx}
                            y={cy - 2.6}
                            textAnchor="middle"
                            fontSize={isSelected ? 2.6 : 2.1}
                            fill={isSelected ? "var(--color-foreground)" : "var(--color-secondary)"}
                            className="pointer-events-none font-medium"
                          >
                            {concept.text}
                          </text>
                        ) : null}
                      </g>
                    );
                  })}
                </g>
              </svg>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                <ToggleChip active={!showColors} onClick={() => setShowColors((v) => !v)}>
                  Hide category colours
                </ToggleChip>
                <ToggleChip active={showAllLabels} onClick={() => setShowAllLabels((v) => !v)}>
                  Show all labels
                </ToggleChip>
              </div>
              <span className="text-[11.5px] text-[var(--color-muted)]">
                Ctrl/⌘ + scroll to zoom · drag to pan when zoomed
              </span>
            </div>
            {!showColors ? (
              <p className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-2)] p-3 text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
                Without colours you can still see the groups. That&apos;s the
                point: an embedding model is never told the categories — the
                clusters come from meaning alone.
              </p>
            ) : null}
          </Panel>
        </section>

        {/* Selected word + comparison */}
        <section className="flex flex-col gap-4 lg:col-span-5">
          <Panel
            icon={Sparkles}
            title={`Selected: ${selected.text}`}
            hint={`Category: ${selected.category}`}
          >
            {selectedExtra ? (
              <p className="rounded-lg border border-[var(--color-border-strong)] bg-[var(--color-surface-3)] p-3 text-[12.5px] leading-relaxed text-[var(--color-foreground)]">
                {selectedExtra.note}
              </p>
            ) : null}
            <NeighborList
              title="Closest in meaning"
              items={neighbors}
              selected={selected}
              onPick={selectConcept}
              dotColor={dotColor}
            />
            <NeighborList
              title="Farthest away"
              items={farthest}
              selected={selected}
              onPick={selectConcept}
              dotColor={dotColor}
            />
            <p className="text-[12px] leading-relaxed text-[var(--color-muted)]">
              Similarity here is the distance on this simplified 2D map. Real
              embeddings compare hundreds of numbers, but the idea is the same:
              close = similar meaning.
            </p>
          </Panel>

          <Panel
            icon={GitCompareArrows}
            title="Compare any two words"
            hint="Pick two words to see how similar an embedding model thinks they are."
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <ConceptPicker
                label="Word A"
                value={selected}
                options={allConcepts}
                onChange={selectConcept}
                exclude={compareWith.text}
              />
              <ConceptPicker
                label="Word B"
                value={compareWith}
                options={allConcepts}
                onChange={setCompareWith}
                exclude={selected.text}
              />
            </div>
            <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[14px] font-medium text-[var(--color-foreground)]">
                  {selected.text} ↔ {compareWith.text}
                </span>
                <span className={cn("rounded px-2 py-0.5 text-[11px] font-medium", comparisonTier.colorClass)}>
                  {comparisonTier.label}
                </span>
                <span className="font-mono text-[12px] text-[var(--color-secondary)]">
                  {formatPercent(comparisonScore)}
                </span>
              </div>
              <div className="mt-2 h-1.5 rounded-full bg-[var(--color-surface-3)]">
                <div
                  className="h-full rounded-full bg-[var(--color-foreground)]"
                  style={{ width: `${Math.max(comparisonScore * 100, 2)}%` }}
                />
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
                {comparisonTier.explanation}
              </p>
            </div>
          </Panel>
        </section>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Panel
          icon={Layers}
          title="What is an embedding?"
          hint="From text to numbers a computer can compare."
        >
          <FlowRow steps={["Text", "Embedding model", "List of numbers (vector)", "Compare by distance"]} />
          <p className="text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
            An embedding model reads text and outputs a list of numbers. Texts
            with similar meaning get similar numbers, so they land near each
            other — which is what the map shows. Real models use 384 to 3,000+
            numbers per text; this map squeezes that into 2D so you can see it.
          </p>
        </Panel>

        <Panel
          icon={Search}
          title="Why this matters"
          hint="Searching by meaning instead of exact words."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <CompareCard title="Keyword search for “Car”" label="Misses" items={["Vehicle", "Automobile", "Sedan"]} tone="limit" />
            <CompareCard title="Semantic search for “Car”" label="Finds" items={["Vehicle", "Automobile", "Transport"]} tone="win" />
          </div>
          <p className="text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
            Because similar meanings sit close together, a search can find
            &ldquo;automobile&rdquo; when you type &ldquo;car&rdquo;. That is
            semantic search, and it&apos;s how RAG finds the right passages.
          </p>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Link
              href="/ai-lab/semantic-search-playground"
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--color-foreground)] underline-offset-4 hover:underline"
            >
              Next: try semantic search
              <ArrowRight size={14} />
            </Link>
            <Link
              href="/ai-lab/rag-explorer"
              className="inline-flex items-center gap-1.5 text-[13px] text-[var(--color-secondary)] underline-offset-4 hover:text-[var(--color-foreground)] hover:underline"
            >
              See it in the RAG Explorer
            </Link>
          </div>
        </Panel>
      </div>
    </div>
  );
}

function NeighborList({
  title,
  items,
  selected,
  onPick,
  dotColor,
}: {
  title: string;
  items: EmbeddingConcept[];
  selected: EmbeddingConcept;
  onPick: (concept: EmbeddingConcept) => void;
  dotColor: (concept: EmbeddingConcept) => string;
}) {
  return (
    <div>
      <p className="mb-1.5 text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--color-secondary)]">
        {title}
      </p>
      <ul className="space-y-1.5">
        {items.map((item) => {
          const score = projectionSimilarity(selected, item);
          return (
            <li key={item.text}>
              <button
                type="button"
                onClick={() => onPick(item)}
                className="flex w-full items-center gap-2 rounded-md border border-[var(--color-border)] bg-[var(--color-background)] px-2.5 py-1.5 text-left transition-colors hover:border-[var(--color-border-strong)]"
              >
                <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: dotColor(item) }} />
                <span className="min-w-0 flex-1 truncate text-[12.5px] text-[var(--color-foreground)]">
                  {item.text}
                </span>
                <span className="h-1.5 w-16 shrink-0 rounded-full bg-[var(--color-surface-3)]">
                  <span
                    className="block h-full rounded-full bg-[var(--color-foreground)]"
                    style={{ width: `${Math.max(score * 100, 3)}%` }}
                  />
                </span>
                <span className="w-9 shrink-0 text-right font-mono text-[11.5px] text-[var(--color-secondary)]">
                  {formatPercent(score)}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ConceptPicker({
  label,
  value,
  options,
  onChange,
  exclude,
}: {
  label: string;
  value: EmbeddingConcept;
  options: EmbeddingConcept[];
  onChange: (concept: EmbeddingConcept) => void;
  exclude: string;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium uppercase tracking-[0.1em] text-[var(--color-secondary)]">
        {label}
      </span>
      <select
        value={value.text}
        onChange={(event) => {
          const concept = options.find((item) => item.text === event.target.value);
          if (concept) onChange(concept);
        }}
        className={cn(
          "rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] px-3 py-2",
          "text-[13px] text-[var(--color-foreground)]",
          "focus-visible:border-[var(--color-border-strong)] focus-visible:outline-none"
        )}
      >
        {options
          .filter((item) => item.text !== exclude)
          .map((concept) => (
            <option key={concept.text} value={concept.text}>
              {concept.text} ({concept.category})
            </option>
          ))}
      </select>
    </label>
  );
}

function FlowRow({ steps }: { steps: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {steps.map((step, index) => (
        <React.Fragment key={step}>
          <span className="rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--color-foreground)]">
            {step}
          </span>
          {index < steps.length - 1 ? (
            <ArrowRight size={12} className="text-[var(--color-muted)]" aria-hidden />
          ) : null}
        </React.Fragment>
      ))}
    </div>
  );
}

function CompareCard({
  title,
  label,
  items,
  tone,
}: {
  title: string;
  label: string;
  items: string[];
  tone: "limit" | "win";
}) {
  return (
    <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-background)] p-3">
      <p className="text-[12.5px] font-medium text-[var(--color-foreground)]">{title}</p>
      <p className="mt-2 text-[11px] uppercase tracking-[0.08em] text-[var(--color-muted)]">
        {label}
      </p>
      <ul className="mt-1 space-y-1">
        {items.map((item) => (
          <li
            key={item}
            className={cn("text-[12.5px]", tone === "limit" ? "text-[#ffb4a8]" : "text-[#b8f7d0]")}
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Panel({
  icon: Icon,
  title,
  hint,
  action,
  children,
}: {
  icon: LucideIcon;
  title: string;
  hint: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-2.5">
          <span className="mt-[1px] inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-muted)]">
            <Icon size={14} />
          </span>
          <div className="flex min-w-0 flex-col gap-1">
            <h2 className="text-[14px] font-medium tracking-[-0.01em] text-[var(--color-foreground)]">
              {title}
            </h2>
            <p className="text-[12.5px] leading-relaxed text-[var(--color-secondary)]">
              {hint}
            </p>
          </div>
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
}

function MiniButton({
  onClick,
  label,
  children,
}: {
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "inline-flex h-7 items-center gap-1 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-2)] px-2 text-[11.5px]",
        "text-[var(--color-secondary)] transition-colors",
        "hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]"
      )}
    >
      {children}
    </button>
  );
}

function ToggleChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-2.5 py-1 text-[12px] transition-colors",
        active
          ? "border-[var(--color-border-strong)] bg-[var(--color-surface-3)] text-[var(--color-foreground)]"
          : "border-[var(--color-border)] bg-[var(--color-surface-2)] text-[var(--color-secondary)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-foreground)]"
      )}
    >
      {children}
    </button>
  );
}
