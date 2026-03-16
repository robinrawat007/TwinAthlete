"use client";

import { useMemo, useState } from "react";
import { Info } from "lucide-react";

export function XPBar({
  xp,
  levelName,
  streakDays,
}: {
  xp: number;
  levelName: string;
  streakDays: number;
}) {
  const [hover, setHover] = useState(false);

  const nextLevelXp = useMemo(() => {
    if (xp < 500) return 500;
    if (xp < 2000) return 2000;
    if (xp < 10000) return 10000;
    return Math.ceil(xp / 10000) * 10000;
  }, [xp]);

  const progress = useMemo(() => {
    const pct = Math.max(0, Math.min(1, xp / Math.max(1, nextLevelXp)));
    return Math.round(pct * 100);
  }, [xp, nextLevelXp]);

  return (
    <div
      className="relative w-full"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      aria-label="XP bar"
    >
      <div className="flex items-center justify-between text-[7px] font-black uppercase tracking-[0.3em] leading-none">
        <div className="flex items-center gap-1.5">
           <span className="text-white/80">{levelName}</span>
           <div className="flex items-center gap-1 text-slate-500">
             <div className="h-2 w-px bg-white/10 mx-1" />
             <span className="text-white/40">SYNC LVL</span>
             <button className="ml-1 text-slate-600 hover:text-brand transition-colors">
               <Info size={10} />
             </button>
           </div>
        </div>
        <div className="flex items-center">
          <span className="text-brand font-bold tabular-nums">{progress}%</span>
        </div>
      </div>
      <div className="mt-2 h-0.5 w-full overflow-hidden rounded-full bg-white/[0.03]">
        <div className="h-full bg-brand shadow-[0_0_8px_rgba(14,165,233,0.4)] transition-all duration-500" style={{ width: `${progress}%` }} />
      </div>

      {hover ? (
        <div className="absolute right-0 top-6 z-10 rounded-lg border border-white/10 bg-[#0A0F1A]/90 px-3 py-1.5 text-[8px] font-black uppercase tracking-[0.2em] text-white backdrop-blur-md">
          {xp} / {nextLevelXp} // NEURAL_XP
        </div>
      ) : null}
    </div>
  );
}


