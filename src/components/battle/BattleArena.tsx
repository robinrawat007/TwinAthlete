"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { getSupabaseClient } from "@/lib/supabase";
import { BattleVote } from "./BattleVote";

type Battle = {
  id: string;
  topic: string;
  athlete1_response: string;
  athlete2_response: string;
  votes_athlete1: number;
  votes_athlete2: number;
};

export function BattleArena({
  battle,
  athlete1,
  athlete2,
}: {
  battle: Battle;
  athlete1: { name: string; accentColor: string };
  athlete2: { name: string; accentColor: string };
}) {
  const [votes1, setVotes1] = useState(battle.votes_athlete1 ?? 0);
  const [votes2, setVotes2] = useState(battle.votes_athlete2 ?? 0);
  const [reveal2, setReveal2] = useState(false);
  const [showVotes, setShowVotes] = useState(false);

  const total = votes1 + votes2;
  const pct1 = total > 0 ? Math.round((votes1 / total) * 100) : 0;
  const pct2 = total > 0 ? 100 - pct1 : 0;

  useEffect(() => {
    const t1 = window.setTimeout(() => setReveal2(true), 1500);
    const t2 = window.setTimeout(() => setShowVotes(true), 2200);
    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, []);

  useEffect(() => {
    const supabase = getSupabaseClient();
    const channel = supabase
      .channel(`battle:${battle.id}`)
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "twin_battles", filter: `id=eq.${battle.id}` },
        (payload) => {
          const next = payload.new as Partial<Battle>;
          setVotes1((prev) => next.votes_athlete1 ?? prev);
          setVotes2((prev) => next.votes_athlete2 ?? prev);
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(channel);
    };
  }, [battle.id]);

  const outsideBorder1 = useMemo(
    () => ({ borderLeft: `3px solid ${athlete1.accentColor}` }),
    [athlete1.accentColor]
  );
  const outsideBorder2 = useMemo(
    () => ({ borderRight: `3px solid ${athlete2.accentColor}` }),
    [athlete2.accentColor]
  );

  return (
    <div className="grid h-full grid-cols-1 gap-3 md:grid-cols-2">
      <div className="rounded-2xl border border-border bg-bg-secondary p-4" style={outsideBorder1}>
        <div className="text-sm font-semibold" style={{ color: athlete1.accentColor }}>
          {athlete1.name}
        </div>
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="mt-3 whitespace-pre-wrap text-sm text-text-primary"
        >
          {battle.athlete1_response}
        </motion.div>
      </div>

      <div className="rounded-2xl border border-border bg-bg-secondary p-4" style={outsideBorder2}>
        <div className="text-sm font-semibold" style={{ color: athlete2.accentColor }}>
          {athlete2.name}
        </div>
        {reveal2 ? (
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mt-3 whitespace-pre-wrap text-sm text-text-primary"
          >
            {battle.athlete2_response}
          </motion.div>
        ) : (
          <div className="mt-6 text-sm text-text-muted">…</div>
        )}
      </div>

      {showVotes ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="md:col-span-2"
        >
          <BattleVote
            battleId={battle.id}
            athlete1Name={athlete1.name}
            athlete2Name={athlete2.name}
            pct1={pct1}
            pct2={pct2}
            onVoted={(v1, v2) => {
              setVotes1(v1);
              setVotes2(v2);
            }}
          />
        </motion.div>
      ) : null}
    </div>
  );
}


