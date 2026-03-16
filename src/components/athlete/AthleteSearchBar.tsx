"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AthleteCard } from "./AthleteCard";
import { AnimatePresence, motion } from "framer-motion";

type SearchState = "idle" | "typing" | "loading" | "found" | "building";

type SearchResponse =
  | { status: "ready"; athlete: { slug: string; name: string; sport?: string | null; accent_color?: string | null; status?: string } }
  | { status: "building"; athleteId: string; slug: string }
  | { error: string };

export function AthleteSearchBar() {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement | null>(null);

  const [query, setQuery] = useState("");
  const [state, setState] = useState<SearchState>("idle");
  const [suggestion, setSuggestion] = useState<{
    slug: string;
    name: string;
    sport?: string | null;
    accent_color?: string | null;
    status?: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    setError(null);
    if (!query.trim()) {
      setState("idle");
      setSuggestion(null);
      return;
    }

    setState("typing");
    const handle = window.setTimeout(async () => {
      setState("loading");
      setSuggestion(null);

      try {
        const res = await fetch(`/api/athlete/search?q=${encodeURIComponent(query.trim())}`);
        const json = (await res.json()) as SearchResponse;

        if ("error" in json) {
          setError(json.error);
          setState("typing");
          return;
        }

        if (json.status === "ready") {
          setSuggestion(json.athlete);
          setState("found");
          return;
        }

        setState("typing");
      } catch {
        setError("Search failed. Try again.");
        setState("typing");
      }
    }, 300);

    return () => window.clearTimeout(handle);
  }, [query]);

  async function onSelectSuggestion(slug: string) {
    router.push(`/athlete/${slug}`);
  }

  async function onDiscover() {
    const name = query.trim();
    if (!name) return;

    setState("loading");
    try {
      const res = await fetch(`/api/athlete/search?q=${encodeURIComponent(name)}`);
      const json = (await res.json()) as SearchResponse;

      if ("error" in json) {
        setError(json.error);
        setState("typing");
        return;
      }

      if (json.status === "ready") {
        setState("found");
        router.push(`/athlete/${json.athlete.slug}`);
        return;
      }

      setState("building");
      router.push(`/athlete/${json.slug}`);
    } catch {
      setError("Could not start building. Try again.");
      setState("typing");
    }
  }

  return (
    <div className="w-full">
      <div className="relative group">
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="SEARCH Champion..."
          className="w-full rounded-xl border border-white/5 bg-white/[0.02] px-5 py-2.5 text-base font-black uppercase tracking-tighter text-white placeholder:text-slate-600 outline-none transition-all focus:border-brand/40 focus:bg-white/[0.05] focus:shadow-[0_0_50px_rgba(14,165,233,0.1)]"
          aria-label="Search athlete"
        />

        <AnimatePresence>
          {state === "loading" && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute right-8 top-1/2 -translate-y-1/2"
            >
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand border-t-transparent shadow-[0_0_15px_rgba(14,165,233,0.5)]" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-2 overflow-hidden text-sm font-semibold text-error/80"
          >
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {query.trim() && (state === "typing" || state === "found") && (
          <motion.div 
            initial={{ y: -10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ type: "spring", bounce: 0.2 }}
            className="mt-3 overflow-hidden rounded-2xl border border-white/10 bg-bg-secondary/80 shadow-2xl backdrop-blur-3xl"
          >
            {suggestion ? (
              <button
                type="button"
                onClick={() => onSelectSuggestion(suggestion.slug)}
                className="group w-full text-left transition-colors hover:bg-white/5"
              >
                <div className="p-3">
                  <AthleteCard
                    athlete={{
                      id: "suggestion",
                      slug: suggestion.slug,
                      name: suggestion.name,
                      sport: suggestion.sport ?? null,
                      accent_color: suggestion.accent_color ?? "#0EA5E9",
                      status: "ready",
                      data_quality_score: 5,
                      tags: [],
                    }}
                    compact
                    asLink={false}
                  />
                </div>
              </button>
            ) : (
              <button
                type="button"
                onClick={onDiscover}
                className="group w-full p-4 text-left transition-colors hover:bg-white/5"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-heading text-base font-bold text-text-primary">
                      Initiate Retrieval for <span className="text-brand">“{query.trim()}”</span>
                    </div>
                    <div className="mt-0.5 text-xs font-medium text-text-secondary">
                      Our system will scan public records to build their AI Twin.
                    </div>
                  </div>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand group-hover:bg-brand group-hover:text-white transition-all">
                    ✨
                  </div>
                </div>
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {state === "building" && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 flex items-center gap-3 px-4 py-2 text-sm font-bold uppercase tracking-widest text-brand animate-pulse"
        >
          <div className="h-2 w-2 rounded-full bg-brand" />
          Synchronizing Neural Matrix for {query.trim()}…
        </motion.div>
      )}

      {query.trim() && suggestion == null && state !== "loading" && state !== "building" && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-4 px-2 text-[10px] font-bold uppercase tracking-[0.2em] text-text-muted"
        >
          Pro Tip: Use full names for precision extraction.
        </motion.div>
      )}
    </div>
  );
}
