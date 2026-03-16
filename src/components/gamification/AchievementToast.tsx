"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo } from "react";
import type { Badge } from "@/types/user";

export function AchievementToast({
  badges,
  onDequeue,
}: {
  badges: Badge[];
  onDequeue: () => void;
}) {
  const current = badges[0] ?? null;

  const xpText = useMemo(() => (current ? `+${current.xp} XP` : ""), [current]);

  useEffect(() => {
    if (!current) return;
    const t = window.setTimeout(() => {
      onDequeue();
    }, 4000);
    return () => window.clearTimeout(t);
  }, [current?.badge_id, onDequeue, current]);

  return (
    <AnimatePresence>
      {current ? (
        <motion.div
          initial={{ opacity: 0, y: 120 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 120 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="fixed bottom-6 left-1/2 z-50 w-full max-w-[360px] -translate-x-1/2"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-bg-secondary px-4 py-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-bg-tertiary text-xl">
              🏅
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-semibold text-text-primary">
                {current.badge_name}
              </div>
              <div className="truncate text-xs text-text-muted">
                {current.badge_description}
              </div>
            </div>
            <div className="text-xs font-semibold" style={{ color: "#F59E0B" }}>
              {xpText}
            </div>
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}


