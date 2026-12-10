/**
 * Static illustration for the AI Lab hero: words plotted as dots on a map,
 * the same idea the Embedding Visualizer (step 1) lets visitors explore.
 * Related words sit close together; unrelated ones sit far apart.
 */

type Side = "l" | "r" | "b";

type Dot = { x: number; y: number; label?: string; side?: Side };

type Cluster = {
  name: string;
  color: string;
  halo: { cx: number; cy: number; rx: number; ry: number };
  dots: Dot[];
};

const CLUSTERS: Cluster[] = [
  {
    name: "Animals",
    color: "#0ea5e9",
    halo: { cx: 115, cy: 130, rx: 78, ry: 58 },
    dots: [
      { x: 105, y: 125, label: "Dog", side: "l" },
      { x: 155, y: 100, label: "Cat", side: "r" },
      { x: 75, y: 165 },
      { x: 140, y: 160, label: "Lion", side: "r" },
    ],
  },
  {
    name: "Vehicles",
    color: "#f59e0b",
    halo: { cx: 415, cy: 105, rx: 70, ry: 52 },
    dots: [
      { x: 390, y: 98, label: "Car", side: "l" },
      { x: 435, y: 128, label: "Bus", side: "b" },
      { x: 385, y: 140 },
      { x: 430, y: 72 },
    ],
  },
  {
    name: "Code",
    color: "#8b5cf6",
    halo: { cx: 395, cy: 285, rx: 72, ry: 52 },
    dots: [
      { x: 385, y: 290, label: "Python", side: "l" },
      { x: 430, y: 255, label: "MySQL", side: "r" },
      { x: 350, y: 258 },
      { x: 440, y: 305 },
    ],
  },
  {
    name: "Food",
    color: "#f43f5e",
    halo: { cx: 125, cy: 290, rx: 68, ry: 52 },
    dots: [
      { x: 105, y: 285, label: "Pizza", side: "l" },
      { x: 150, y: 262, label: "Pasta", side: "r" },
      { x: 92, y: 318 },
      { x: 150, y: 318, label: "Soup", side: "r" },
    ],
  },
];

function labelProps(dot: Dot) {
  const side = dot.side ?? "r";
  if (side === "l") return { x: dot.x - 12, y: dot.y + 5, anchor: "end" as const };
  if (side === "b") return { x: dot.x, y: dot.y + 26, anchor: "middle" as const };
  return { x: dot.x + 12, y: dot.y + 5, anchor: "start" as const };
}

export function AiLabHeroMap() {
  return (
    <figure className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-surface)]">
        <svg
          viewBox="0 0 520 380"
          role="img"
          aria-label="Words drawn as dots on a map. Animals, vehicles, code words and food each form their own group. Dog and Cat sit close together, while Dog and Python are far apart."
          className="h-auto w-full"
        >
          <defs>
            <pattern id="ai-lab-map-grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="var(--color-border)"
                strokeWidth="1"
                opacity="0.6"
              />
            </pattern>
          </defs>
          <rect width="520" height="380" fill="url(#ai-lab-map-grid)" />

          {/* Far apart: Dog and Python */}
          <line
            x1="105"
            y1="125"
            x2="385"
            y2="290"
            stroke="var(--color-muted)"
            strokeWidth="1.5"
            strokeDasharray="4 6"
            opacity="0.55"
          />
          <g>
            <rect
              x="208"
              y="186"
              width="74"
              height="24"
              rx="12"
              fill="var(--color-surface)"
              stroke="var(--color-border-strong)"
            />
            <text
              x="245"
              y="203"
              textAnchor="middle"
              fontSize="13"
              className="fill-[var(--color-secondary)]"
            >
              8% alike
            </text>
          </g>

          {/* Close together: Dog and Cat */}
          <line
            x1="105"
            y1="125"
            x2="155"
            y2="100"
            stroke="var(--color-foreground)"
            strokeWidth="2"
          />
          <g>
            <rect
              x="54"
              y="62"
              width="92"
              height="26"
              rx="13"
              fill="var(--color-foreground)"
            />
            <text
              x="100"
              y="80"
              textAnchor="middle"
              fontSize="13"
              fontWeight="700"
              fill="var(--color-background)"
            >
              93% alike
            </text>
          </g>

          {CLUSTERS.map((cluster) => (
            <g key={cluster.name}>
              <ellipse
                cx={cluster.halo.cx}
                cy={cluster.halo.cy}
                rx={cluster.halo.rx}
                ry={cluster.halo.ry}
                fill={cluster.color}
                opacity="0.12"
              />
              {cluster.dots.map((dot) => {
                const label = dot.label ? labelProps(dot) : null;
                return (
                  <g key={`${dot.x}-${dot.y}`}>
                    <circle cx={dot.x} cy={dot.y} r="8" fill={cluster.color} />
                    <circle
                      cx={dot.x}
                      cy={dot.y}
                      r="8"
                      fill="none"
                      stroke="var(--color-surface)"
                      strokeWidth="2"
                    />
                    {label ? (
                      <text
                        x={label.x}
                        y={label.y}
                        textAnchor={label.anchor}
                        fontSize="15"
                        fontWeight="600"
                        className="fill-[var(--color-foreground)]"
                      >
                        {dot.label}
                      </text>
                    ) : null}
                  </g>
                );
              })}
            </g>
          ))}
        </svg>
      </div>
      <figcaption className="text-[13px] leading-relaxed text-[var(--color-secondary)]">
        Each dot is a word. Words with similar meaning land close together. This is the map you
        build in step 1.
      </figcaption>
    </figure>
  );
}
