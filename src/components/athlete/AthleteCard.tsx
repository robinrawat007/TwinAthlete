import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { DataQualityBadge } from "./DataQualityBadge";

export function AthleteCard({
  athlete,
  compact,
  asLink = true,
}: {
  athlete: {
    id: string;
    slug: string;
    name: string;
    sport: string | null;
    tags: string[];
    accent_color: string;
    data_quality_score: number;
    image_url?: string;
    famous_quote?: string;
    status?: string;
  };
  compact?: boolean;
  asLink?: boolean;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const building = athlete.status === "building";

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const { left, top } = cardRef.current.getBoundingClientRect();
    const x = e.clientX - left;
    const y = e.clientY - top;
    cardRef.current.style.setProperty("--mouse-x", `${x}px`);
    cardRef.current.style.setProperty("--mouse-y", `${y}px`);
  };

  const card = (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 300, damping: 25 }}
      className="group relative h-36 overflow-hidden rounded-xl border border-white/10 bg-[#0F172A] p-3 backdrop-blur-md transition-all duration-500 hover:border-white/20 hover:shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex flex-col justify-between"
      style={{ 
        // @ts-ignore
        "--athlete-accent-glow": `${athlete.accent_color}30`,
        // @ts-ignore
        "--athlete-accent-solid": athlete.accent_color
      }}
    >
      {/* Background Image with Overlay */}
      <div className="absolute inset-0 z-0">
        <Image 
          src={athlete.image_url || "/placeholders/athlete-shadow.jpg"} 
          alt={athlete.name}
          fill
          className="h-full w-full object-cover object-top opacity-40 grayscale transition-all duration-700 group-hover:opacity-60 group-hover:grayscale-0"
          unoptimized={!!athlete.image_url?.startsWith('http')}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F1A] via-[#0A0F1A]/40 to-transparent" />
      </div>

      {/* Trading Card Glow - Hidden by default, fades in on hover */}
      <div 
        className="absolute inset-0 z-[1] opacity-0 transition-opacity duration-700 group-hover:opacity-100"
        style={{
          background: `radial-gradient(circle at var(--mouse-x, 50%) var(--mouse-y, 50%), var(--athlete-accent-glow), transparent 60%)`
        }}
      />

      <div className="relative z-10 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="truncate font-heading text-lg font-[900] tracking-tight text-white transition-colors group-hover:text-brand">
            {athlete.name}
          </div>
          <div className="mt-1 flex flex-col gap-0.5">
            <span className="text-[7px] font-black uppercase tracking-[0.2em] text-brand">
              {athlete.sport ?? "ATHLETE"}
            </span>
            {athlete.famous_quote && (
              <span className="text-[11px] italic font-medium text-slate-400 group-hover:text-slate-200 transition-colors line-clamp-2 max-w-[180px]">
                "{athlete.famous_quote}"
              </span>
            )}
          </div>
        </div>
      </div>

      {!compact && athlete.tags?.length ? (
        <div className="relative z-10 mt-2 flex flex-wrap gap-1">
          {athlete.tags.slice(0, 3).map((t) => (
            <span
              key={t}
              className="rounded-md border border-white/5 bg-white/5 backdrop-blur-sm px-1.5 py-0.5 text-[7px] font-black uppercase tracking-[0.1em] text-slate-300 transition-all group-hover:border-brand/30 group-hover:text-brand"
            >
              {t}
            </span>
          ))}
        </div>
      ) : null}

      {building ? (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-4 bg-[#0A0F1A]/80 backdrop-blur-md">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-brand border-t-transparent shadow-[0_0_30px_rgba(14,165,233,0.4)]" />
          <div className="font-heading text-[10px] font-black uppercase tracking-[0.4em] text-brand animate-pulse">
            Neural Syncing
          </div>
        </div>
      ) : null}

      {/* Subtle Bottom Accent Glow */}
      <div 
        className="absolute bottom-0 left-0 h-1 w-full opacity-10 transition-opacity duration-500 group-hover:opacity-100 z-10"
        style={{ background: `linear-gradient(to right, transparent, ${athlete.accent_color}, transparent)` }}
      />
    </motion.div>
  );

  if (!asLink) return card;

  return (
    <Link href={`/athlete/${athlete.slug || ""}`} className="block outline-none">
      {card}
    </Link>
  );
}


