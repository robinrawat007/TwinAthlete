"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { AthleteSearchBar } from "@/components/athlete/AthleteSearchBar";
import { AthleteCard } from "@/components/athlete/AthleteCard";
import { getSupabaseClient } from "@/lib/supabase";
import { Trophy, Zap, Target, Disc, Swords, Gamepad2, Dribbble, Gauge, Shield, Flag, Star, CircleDot } from "lucide-react";
import { useUser } from "@clerk/nextjs";
import { useUserStore } from "@/stores/userStore";

type Athlete = {
  id: string;
  slug: string;
  name: string;
  sport: string | null;
  tags: string[];
  accent_color: string;
  data_quality_score: number;
  status: string;
  image_url?: string;
  famous_quote?: string;
};

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [athletes, setAthletes] = useState<Athlete[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useUser();
  const [recentAthletes, setRecentAthletes] = useState<Athlete[]>([]);

  const categories = [
    { label: "Football", value: "football", icon: <Dribbble size={14} /> },
    { label: "Cricket", value: "cricket", icon: <CircleDot size={14} /> },
    { label: "Basketball", value: "basketball", icon: <Trophy size={14} /> }, // Swapped Trophy for Basketball since Dribbble is used for Soccer now
    { label: "Tennis", value: "tennis", icon: <Target size={14} /> },
    { label: "Athletics", value: "athletics", icon: <Zap size={14} /> },
    { label: "Combat", value: "combat", icon: <Swords size={14} /> },
    { label: "F1", value: "f1", icon: <Gauge size={14} /> },
    { label: "E-Sports", value: "esports", icon: <Gamepad2 size={14} /> },
  ];

  // Fetch trending athletes (seed athletes first)
  useEffect(() => {
    async function fetchAthletes() {
      const supabase = getSupabaseClient();
      
      let query = supabase
        .from("athletes")
        .select("id, slug, name, sport, tags, accent_color, data_quality_score, status, image_url, famous_quote")
        .eq("status", "ready")
        .order("is_seed", { ascending: false })
        .order("search_count", { ascending: false })
        .limit(8);

      if (selectedCategory) {
        query = query.ilike("sport", `%${selectedCategory}%`);
      }

      const { data, error } = await query;

      if (!error && data) {
        setAthletes(data as Athlete[]);
      }
      setLoading(false);
    }

    fetchAthletes();
  }, [selectedCategory]);

  // Fetch recent conversations if user is logged in
  useEffect(() => {
    async function fetchRecent() {
      const supabase = getSupabaseClient();
      if (!user) return;

      // Get recent conversations with athlete details
      const { data } = await supabase
        .from("conversations")
        .select(`
          athlete_id,
          athletes:athlete_id (id, slug, name, sport, tags, accent_color, data_quality_score, status, image_url, famous_quote)
        `)
        .eq("user_id", user.id)
        .order("updated_at", { ascending: false })
        .limit(4);

      if (data) {
        const recent = data
          .map((c: any) => {
            const a = Array.isArray(c.athletes) ? c.athletes[0] : c.athletes;
            return a;
          })
          .filter((a: any): a is Athlete => a !== null && a.status === "ready" && !!a.slug);
        setRecentAthletes(recent);
      }
    }

    fetchRecent();
  }, [user, setRecentAthletes]);

  return (
    <main className="min-h-screen bg-[#0A0F1A] selection:bg-brand/20 selection:text-brand">
      {/* Hero Section */}
      <section className="relative flex min-h-[25vh] flex-col items-center justify-center overflow-hidden px-4 pt-2">
        {/* Dynamic Background Glows */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.03, 0.06, 0.03],
            }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-1/4 -left-1/4 h-[80%] w-[80%] rounded-full bg-brand/10 blur-[100px]"
          />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 text-center"
        >
          <h1 className="font-heading text-4xl font-[900] tracking-tighter text-slate-50 md:text-[4.5rem] leading-[0.85] uppercase">
            TWIN<br />
            <span className="text-brand italic font-[1000]">ATHLETE</span>
          </h1>
          
          <p className="mx-auto mt-1 max-w-xl text-[7px] font-black uppercase tracking-[0.4em] text-slate-500 leading-relaxed">
            SUMMON THE <span className="text-white">DIGITAL SOULS</span> OF LEGENDS
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="relative z-10 mt-4 w-full max-w-lg px-4"
        >
          <div className="group relative rounded-xl border border-white/5 bg-white/[0.02] p-1 backdrop-blur-2xl transition-all duration-700 hover:border-brand/30">
            <AthleteSearchBar />
          </div>
        </motion.div>

        {/* Category HUD */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="relative z-10 mt-4 flex flex-wrap justify-center gap-1.5 px-4"
        >
          {categories.map((cat, index) => {
            const isActive = selectedCategory === cat.value;
            return (
              <motion.button
                key={cat.value}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + (index * 0.03) }}
                onClick={() => setSelectedCategory(isActive ? null : cat.value)}
                className={`group relative flex items-center gap-2 overflow-hidden rounded-md border px-2.5 py-1.5 transition-all duration-300 ${isActive ? "border-brand bg-brand/10 text-brand" : "border-white/5 bg-white/[0.01] hover:border-white/20 hover:bg-white/[0.04]"}`}
              >
                <span className={`relative z-10 transition-transform group-hover:scale-110 ${isActive ? "text-brand" : "text-slate-400"}`}>
                  {cat.icon}
                </span>
                <span className={`relative z-10 text-[7px] font-black uppercase tracking-[0.2em] ${isActive ? "text-brand" : "text-slate-500 group-hover:text-slate-300"}`}>
                  {cat.label}
                </span>
              </motion.button>
            );
          })}
        </motion.div>
      </section>

      {/* Main Content Containers */}
      <div className="mx-auto max-w-[1600px] px-4 pb-10">
        <section className="mt-20">
          {/* Recently Talked To */}
          {user && recentAthletes.length > 0 && (
            <div className="mx-auto mb-16 max-w-7xl">
              <div className="mb-8 flex items-center gap-4">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/5" />
                <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500">
                  RECENT RETRIEVALS
                </h2>
                <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/5" />
              </div>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {recentAthletes.map((athlete: Athlete, index: number) => (
                  <motion.div
                    key={athlete.id}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: index * 0.1, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <AthleteCard athlete={athlete} />
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {/* Trending Legends Header */}
          <div className="mx-auto mb-8 max-w-7xl">
            <div className="flex items-center gap-4">
              <div className="h-px flex-1 bg-gradient-to-r from-transparent to-white/5" />
              <h2 className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500 text-center">
                {selectedCategory ? `${categories.find(c => c.value === selectedCategory)?.label} DIVISION` : "TRENDING LEGENDS"}
              </h2>
              <div className="h-px flex-1 bg-gradient-to-l from-transparent to-white/5" />
            </div>
          </div>

          {/* Grid Content */}
          <div className="mx-auto max-w-7xl">
            {loading ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {[...Array(8)].map((_, i) => (
                  <div key={i} className="h-64 animate-pulse rounded-[2rem] border border-white/5 bg-white/[0.02]" />
                ))}
              </div>
            ) : athletes.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {athletes.map((athlete, index) => (
                  <motion.div
                    key={athlete.id}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: (index % 4) * 0.1, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <AthleteCard athlete={athlete} />
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="rounded-[2rem] border border-white/5 bg-white/[0.01] p-20 text-center backdrop-blur-3xl">
                <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600">
                  [NO ATHLETES FOUND]
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

