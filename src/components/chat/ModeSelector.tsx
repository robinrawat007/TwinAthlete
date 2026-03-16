"use client";

import { motion } from "framer-motion";
import type { ChatMode } from "@/types/chat";
import type { Tier } from "@/types/user";

const MODES: Array<{ mode: ChatMode; label: string; emoji: string; proOnly?: boolean }> =
  [
    { mode: "chat", label: "Chat", emoji: "💬" },
    { mode: "mentor", label: "Mentor", emoji: "🎯", proOnly: true },
    { mode: "battle", label: "Battle", emoji: "⚔️", proOnly: true },
    { mode: "timemachine", label: "Time Machine", emoji: "🕰️", proOnly: true },
    { mode: "wwad", label: "WWAD", emoji: "⚡", proOnly: true },
  ];

export function ModeSelector({
  value,
  onChange,
  accentColor,
  tier,
  onUpgradeRequested,
}: {
  value: ChatMode;
  onChange: (mode: ChatMode) => void;
  accentColor: string;
  tier: Tier;
  onUpgradeRequested?: () => void;
}) {
  return (
    <div className="relative flex items-center gap-2 overflow-x-auto rounded-2xl border border-border bg-bg-secondary p-2">
      {MODES.map((m) => {
        const locked = m.proOnly && tier === "free";
        const active = value === m.mode;
        return (
          <button
            key={m.mode}
            type="button"
            onClick={() => {
              if (locked) {
                onUpgradeRequested?.();
                return;
              }
              onChange(m.mode);
            }}
            className={[
              "relative flex items-center gap-2 rounded-xl px-3 py-2 text-sm whitespace-nowrap",
              active ? "text-text-primary" : "text-text-muted hover:text-text-primary",
            ].join(" ")}
            aria-label={`Select mode ${m.label}`}
          >
            <span>{m.emoji}</span>
            <span style={active ? { color: accentColor } : undefined}>{m.label}</span>
            {locked ? <span className="ml-1 text-xs">🔒</span> : null}
            {active ? (
              <motion.div
                layoutId="mode-underline"
                className="absolute inset-x-2 -bottom-1 h-[2px] rounded-full"
                style={{ background: accentColor }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            ) : null}
          </button>
        );
      })}
    </div>
  );
}


