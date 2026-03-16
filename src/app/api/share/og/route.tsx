import { ImageResponse } from "@vercel/og";

export const runtime = "edge";

const MODE_EMOJI: Record<string, string> = {
  chat: "💬",
  mentor: "🎯",
  battle: "⚔️",
  timemachine: "🕰️",
  wwad: "⚡",
};

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const athlete = searchParams.get("athlete") ?? "Athlete";
  const quote = (searchParams.get("quote") ?? "").slice(0, 200);
  const color = searchParams.get("color") ?? "#0EA5E9";
  const mode = (searchParams.get("mode") ?? "chat").toLowerCase();
  const emoji = MODE_EMOJI[mode] ?? "💬";
  const modeLabel = mode === "timemachine" ? "Time Machine" : mode.toUpperCase();

  return new ImageResponse(
    (
      <div
        style={{
          width: "1200px",
          height: "630px",
          background: "#0F172A",
          display: "flex",
          flexDirection: "row",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ width: "12px", background: color }} />
        <div
          style={{
            flex: 1,
            padding: "56px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ fontSize: "24px" }}>{emoji}</div>
              <div style={{ fontSize: "22px", color: "#64748B" }}>
                {modeLabel} · TwinAthlete
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <div style={{ fontSize: "52px", fontWeight: 700, color }}>
                {athlete}
              </div>
              <div
                style={{
                  fontSize: "34px",
                  color: "#F1F5F9",
                  fontStyle: "italic",
                  lineHeight: 1.45,
                  whiteSpace: "pre-wrap",
                }}
              >
                {quote}
              </div>
            </div>
          </div>

          <div style={{ fontSize: "20px", color: "#475569" }}>
            twinathlete.io · AI Twin — Not the real {athlete}
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      headers: {
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    }
  );
}

