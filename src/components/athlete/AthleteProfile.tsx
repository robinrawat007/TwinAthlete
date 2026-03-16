"use client";

import { useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { ModeSelector } from "@/components/chat/ModeSelector";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { DataQualityBadge } from "./DataQualityBadge";
import type { ChatMode } from "@/types/chat";

interface Athlete {
  id: string;
  slug: string;
  name: string;
  sport: string | null;
  nationality: string | null;
  era: string | null;
  accent_color: string;
  tagline: string | null;
  twin_voice_desc: string | null;
  mentor_focus: string | null;
  tags: string[] | null;
  persona_json: any;
  data_quality_score: number;
  image_url: string | null;
}

export function AthleteProfile({ athlete }: { athlete: Athlete }) {
  const [selectedMode, setSelectedMode] = useState<ChatMode>("chat");

  const accentColor = athlete.accent_color || "#0EA5E9";

  return (
    <div className="flex flex-col h-full bg-[#0A0F1A]">
      {/* Cinematic Hero Section */}
      <section className="relative px-8 pt-8 pb-4">
        {/* Ambient Backdrop */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none opacity-20">
          <div 
            className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] blur-[120px] rounded-full"
            style={{ background: `radial-gradient(circle, ${accentColor} 0%, transparent 70%)` }}
          />
        </div>

        <div className="relative z-10 flex flex-col md:flex-row gap-8 items-start md:items-end">
          {/* Athlete Visualization (HUD Portrait) */}
          <div className="relative h-40 w-40 flex-shrink-0 group overflow-hidden rounded-[2rem] border border-white/10 p-1">
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent z-10" />
            <Image 
              src={athlete.image_url || "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=400"} 
              alt={athlete.name}
              fill
              className="h-full w-full object-cover rounded-[1.8rem] grayscale group-hover:grayscale-0 transition-all duration-700"
              unoptimized={!!athlete.image_url?.startsWith('http')}
            />
            {/* HUD Scanline Effect */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_2px,3px_100%] z-20 pointer-events-none" />
          </div>

          <div className="flex-1 space-y-4">
            <div className="space-y-1">
              <div className="flex items-center gap-3">
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">Retrieval Profile</span>
                <DataQualityBadge score={athlete.data_quality_score} />
              </div>
              <h1 className="text-4xl md:text-5xl font-[900] tracking-tighter text-white uppercase italic leading-none">
                {athlete.name}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                <span style={{ color: accentColor }}>{athlete.sport || "Athlete"}</span>
                <span className="h-1 w-1 rounded-full bg-slate-700" />
                <span>{athlete.nationality || "Global"}</span>
                <span className="h-1 w-1 rounded-full bg-slate-700" />
                <span>{athlete.era || "Modern Era"}</span>
              </div>
            </div>

            <p className="max-w-xl text-xs font-medium leading-relaxed text-slate-500 italic">
              "{athlete.tagline || `A legend in the world of ${athlete.sport}.`}"
            </p>

            <div className="flex flex-wrap gap-2">
              {athlete.tags?.map((tag) => (
                <span 
                  key={tag}
                  className="rounded-full border border-white/5 bg-white/[0.02] px-3 py-1 text-[8px] font-black uppercase tracking-widest text-slate-500"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>

          <div className="w-full md:w-auto mt-4 md:mt-0">
            <ModeSelector 
              value={selectedMode} 
              accentColor={accentColor} 
              tier="free" 
              onChange={setSelectedMode} 
            />
          </div>
        </div>
      </section>

      {/* Interactive Stage (Chat) */}
      <section className="flex-1 px-8 pb-8">
        <div className="h-full rounded-[2.5rem] border border-white/5 bg-white/[0.01] backdrop-blur-3xl overflow-hidden">
          <ChatWindow 
            athlete={{
              slug: athlete.slug,
              name: athlete.name,
              accentColor: accentColor
            }}
          />
        </div>
      </section>
    </div>
  );
}
