"use client";

import { useMemo, useState } from "react";

function qualityLabel(score: number) {
  if (score >= 5) return "Elite grounding";
  if (score === 4) return "High grounding";
  if (score === 3) return "Medium grounding";
  if (score === 2) return "Low grounding";
  return "Very low grounding";
}

export function DataQualityBadge({ score }: { score: number }) {
  const [hover, setHover] = useState(false);

  const stars = useMemo(() => {
    const s = Math.max(0, Math.min(5, Math.round(score)));
    return Array.from({ length: 5 }).map((_, i) => i < s);
  }, [score]);

  const color =
    score >= 4 ? "#F59E0B" : score === 3 ? "#FBBF24" : "#64748B";

  return (
    <div
      className="relative flex items-center gap-1"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      aria-label="Data quality badge"
    >
      {stars.map((filled, i) => (
        <span
          key={i}
          className="text-xs"
          style={{ color: filled ? color : "#334155" }}
          aria-hidden="true"
        >
          ★
        </span>
      ))}

      {hover ? (
        <div className="absolute right-0 top-5 z-10 w-max rounded-lg border border-border bg-bg-secondary px-2 py-1 text-[11px] text-text-muted">
          {qualityLabel(Math.round(score))}
        </div>
      ) : null}
    </div>
  );
}


