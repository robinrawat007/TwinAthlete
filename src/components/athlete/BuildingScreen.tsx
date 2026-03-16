"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";

type BuildStatus = "queued" | "building" | "ready" | "failed" | "complete";

const STAGES: Array<{ key: string; label: string }> = [
  { key: "youtube", label: "YouTube transcripts" },
  { key: "news", label: "News quotes" },
  { key: "wikipedia", label: "Wikipedia biography" },
  { key: "books", label: "Books & previews" },
  { key: "embeddings", label: "Embeddings + upsert" },
  { key: "persona", label: "Persona extraction" },
  { key: "complete", label: "Twin ready" },
];

function stageIndex(stage: string | null | undefined): number {
  if (!stage) return -1;
  const idx = STAGES.findIndex((s) => s.key === stage);
  return idx;
}

export function BuildingScreen({
  slug,
  athleteName,
}: {
  slug: string;
  athleteName: string;
}) {
  const router = useRouter();
  const [status, setStatus] = useState<BuildStatus>("building");
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const currentStageIndex = useMemo(() => stageIndex(stage), [stage]);

  const poll = useCallback(async () => {
    try {
      const res = await fetch(`/api/athlete/${encodeURIComponent(slug)}/status`, {
        cache: "no-store",
      });
      const json = (await res.json()) as {
        status: string;
        current_stage: string | null;
        progress_pct: number;
        error_message: string | null;
      };

      setStatus((json.status as BuildStatus) ?? "building");
      setStage(json.current_stage);
      setProgress(json.progress_pct ?? 0);
      setError(json.error_message ?? null);

      if (json.status === "ready" || json.status === "complete") {
        setProgress(100);
        window.setTimeout(() => router.replace(`/athlete/${slug}`), 450);
      }
    } catch {
      setError("Build status unavailable. Retrying…");
    }
  }, [router, slug]);

  useEffect(() => {
    const initial = window.setTimeout(() => {
      void poll();
    }, 0);
    const t = window.setInterval(poll, 3000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(t);
    };
  }, [poll]);

  async function onRetry() {
    setError(null);
    await poll();
  }

  return (
    <AnimatePresence>
      <motion.div
        key="building"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen bg-bg-primary px-5 py-10 text-text-primary"
      >
        <div className="mx-auto w-full max-w-xl">
          <div className="text-3xl font-bold tracking-tight">{athleteName}</div>
          <div className="mt-1 text-sm text-text-muted">
            Building your AI twin — grounded in real public record
          </div>

          <div className="mt-8 space-y-3">
            {STAGES.map((s, idx) => {
              const done = idx <= currentStageIndex && currentStageIndex >= 0;
              const active = idx === currentStageIndex;
              return (
                <div
                  key={s.key}
                  className="flex items-center justify-between rounded-xl border border-border bg-bg-secondary px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-6 w-6">
                      <AnimatePresence initial={false}>
                        {done ? (
                          <motion.div
                            key="check"
                            initial={{ scale: 0.7, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex h-6 w-6 items-center justify-center rounded-full bg-success text-bg-primary"
                            aria-label="Stage complete"
                          >
                            ✓
                          </motion.div>
                        ) : (
                          <motion.div
                            key="dot"
                            initial={{ opacity: 0.6 }}
                            animate={{ opacity: active ? 1 : 0.6 }}
                            className="h-6 w-6 rounded-full border border-border bg-bg-tertiary"
                            aria-hidden="true"
                          />
                        )}
                      </AnimatePresence>
                    </div>
                    <div className="text-sm">{s.label}</div>
                  </div>
                  <div className="text-xs text-text-muted">
                    {done ? "Done" : active ? "In progress" : ""}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-8">
            <div className="h-2 w-full overflow-hidden rounded-full bg-bg-tertiary">
              <motion.div
                className="h-2 bg-brand"
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(0, Math.min(100, progress))}%` }}
                transition={{ ease: "easeOut", duration: 0.4 }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-text-muted">
              <div>{Math.round(progress)}%</div>
              <div>{status === "failed" ? "Failed" : "Building…"}</div>
            </div>
          </div>

          {status === "failed" ? (
            <div className="mt-6 rounded-2xl border border-border bg-bg-secondary p-4">
              <div className="text-sm font-semibold text-error">Build failed</div>
              <div className="mt-1 text-sm text-text-muted">
                {error ?? "Something went wrong. Please try again."}
              </div>
              <button
                type="button"
                onClick={onRetry}
                className="mt-4 w-full rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-bg-primary hover:bg-brand-dark"
              >
                Retry
              </button>
            </div>
          ) : null}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}


