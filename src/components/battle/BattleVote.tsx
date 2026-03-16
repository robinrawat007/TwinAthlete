"use client";

import { useState } from "react";

export function BattleVote({
  battleId,
  athlete1Name,
  athlete2Name,
  pct1,
  pct2,
  onVoted,
}: {
  battleId: string;
  athlete1Name: string;
  athlete2Name: string;
  pct1: number;
  pct2: number;
  onVoted: (votes1: number, votes2: number) => void;
}) {
  const [loading, setLoading] = useState<"athlete1" | "athlete2" | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function vote(voteFor: "athlete1" | "athlete2") {
    setError(null);
    setLoading(voteFor);
    try {
      const res = await fetch(`/api/battle/${encodeURIComponent(battleId)}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ voteFor }),
      });
      const json = (await res.json().catch(() => null)) as
        | {
            votes_athlete1: number;
            votes_athlete2: number;
            pct_athlete1: number;
            pct_athlete2: number;
            error?: string;
          }
        | null;

      if (!res.ok) {
        throw new Error(json?.error ?? "Vote failed");
      }

      onVoted(json?.votes_athlete1 ?? 0, json?.votes_athlete2 ?? 0);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Vote failed");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="rounded-2xl border border-border bg-bg-secondary p-4">
      <div className="text-sm font-semibold text-text-primary">Vote</div>
      <div className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
        <button
          type="button"
          onClick={() => void vote("athlete1")}
          disabled={loading !== null}
          className="rounded-xl border border-border bg-bg-tertiary px-4 py-3 text-left text-sm text-text-primary hover:bg-bg-secondary disabled:opacity-60"
          aria-label={`Vote for ${athlete1Name}`}
        >
          <div className="flex items-center justify-between">
            <span>{athlete1Name}</span>
            <span className="text-text-muted">{pct1}%</span>
          </div>
        </button>
        <button
          type="button"
          onClick={() => void vote("athlete2")}
          disabled={loading !== null}
          className="rounded-xl border border-border bg-bg-tertiary px-4 py-3 text-left text-sm text-text-primary hover:bg-bg-secondary disabled:opacity-60"
          aria-label={`Vote for ${athlete2Name}`}
        >
          <div className="flex items-center justify-between">
            <span>{athlete2Name}</span>
            <span className="text-text-muted">{pct2}%</span>
          </div>
        </button>
      </div>
      {error ? <div className="mt-3 text-sm text-error">{error}</div> : null}
    </div>
  );
}


