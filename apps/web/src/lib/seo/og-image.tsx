import { ImageResponse } from "next/og";

/** Shared 1200x630 share card for AI Lab pages (Open Graph and Twitter). */
export const AI_LAB_OG_SIZE = { width: 1200, height: 630 };

type AiLabOgOptions = {
  /** Small label above the title, e.g. "AI Lab · Interactive tool". */
  eyebrow?: string;
  title: string;
  subtitle?: string;
  /** Bottom-left label; defaults to the AI Lab URL. */
  footer?: string;
};

export function renderAiLabOgImage({
  eyebrow = "AI Lab",
  title,
  subtitle,
  footer = "shriyashsharma.com/ai-lab",
}: AiLabOgOptions) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background:
            "linear-gradient(135deg, #0b0d12 0%, #121826 55%, #1b2436 100%)",
          color: "#f5f7fb",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
          <div
            style={{
              display: "flex",
              width: 14,
              height: 14,
              borderRadius: 999,
              background: "#7dd3fc",
            }}
          />
          <div
            style={{
              display: "flex",
              fontSize: 26,
              letterSpacing: 3,
              textTransform: "uppercase",
              color: "#9aa4b8",
            }}
          >
            {eyebrow}
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              display: "flex",
              fontSize: title.length > 48 ? 60 : 72,
              fontWeight: 600,
              lineHeight: 1.08,
              letterSpacing: -1.5,
              maxWidth: 1020,
            }}
          >
            {title}
          </div>
          {subtitle ? (
            <div
              style={{
                display: "flex",
                fontSize: 30,
                lineHeight: 1.35,
                color: "#c3cad8",
                maxWidth: 980,
              }}
            >
              {subtitle}
            </div>
          ) : null}
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            fontSize: 26,
            color: "#9aa4b8",
          }}
        >
          <div style={{ display: "flex" }}>{footer}</div>
          <div style={{ display: "flex", color: "#7dd3fc" }}>
            Free · Runs in your browser
          </div>
        </div>
      </div>
    ),
    { ...AI_LAB_OG_SIZE }
  );
}
