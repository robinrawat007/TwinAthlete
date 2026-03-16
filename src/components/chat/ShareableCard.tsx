"use client";
// Forced refresh to fix SSR window error

import { useMemo, useState, useEffect } from "react";
import Image from "next/image";
import type { ChatMode } from "@/types/chat";

export function ShareableCard({
  open,
  onClose,
  athleteName,
  quote,
  accentColor,
  mode,
}: {
  open: boolean;
  onClose: () => void;
  athleteName: string;
  quote: string;
  accentColor: string;
  mode: ChatMode;
}) {
  const [ogUrl, setOgUrl] = useState<string>("");

  useEffect(() => {
    if (typeof window === "undefined") return;
    const origin = window.location.origin;
    const url = new URL("/api/share/og", origin);
    url.searchParams.set("athlete", athleteName);
    url.searchParams.set("quote", quote.slice(0, 200));
    url.searchParams.set("color", accentColor);
    url.searchParams.set("mode", mode);
    setOgUrl(url.toString());
  }, [athleteName, quote, accentColor, mode]);

  const waUrl = useMemo(() => {
    if (!ogUrl) return "";
    const text = `${athleteName}: "${quote}"\n\n${ogUrl}`;
    return `https://wa.me/?text=${encodeURIComponent(text)}`;
  }, [athleteName, quote, ogUrl]);

  const xUrl = useMemo(() => {
    if (!ogUrl) return "";
    const text = `${athleteName}: "${quote}"`;
    return `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(
      ogUrl
    )}`;
  }, [athleteName, quote, ogUrl]);

  if (!open || !ogUrl) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0A0F1A]/80 p-4 backdrop-blur-xl">
      <div className="w-full max-w-lg overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/[0.02] shadow-[0_40px_100px_rgba(0,0,0,0.8)]">
        <div className="flex items-center justify-between px-8 py-6">
          <div className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">
            EXPORT_HUD // <span className="text-white">Neural Capture</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/5 bg-white/5 text-xs text-slate-500 transition-all hover:text-white"
            aria-label="Close share modal"
          >
            ✕
          </button>
        </div>

        <div className="p-8 pt-0">
          <div className="relative aspect-[1200/630] w-full overflow-hidden rounded-2xl border border-white/10 shadow-2xl">
            <Image
              src={ogUrl}
              alt="Shareable quote card preview"
              fill
              className="object-cover"
              unoptimized
            />
          </div>

          <div className="mt-8 grid grid-cols-2 gap-3">
            <a
              href={waUrl}
              target="_blank"
              rel="noreferrer"
              className="col-span-2 flex h-14 items-center justify-center rounded-2xl bg-[#25D366]/10 border border-[#25D366]/20 text-[10px] font-black uppercase tracking-[0.2em] text-[#25D366] transition-all hover:bg-[#25D366]/20"
            >
              🚀 Send via WhatsApp
            </a>
            <a
              href={xUrl}
              target="_blank"
              rel="noreferrer"
              className="flex h-14 items-center justify-center rounded-2xl border border-white/5 bg-white/[0.02] text-[10px] font-black uppercase tracking-[0.2em] text-white transition-all hover:bg-white/[0.05]"
            >
              🐦 Transmission X
            </a>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(ogUrl);
                onClose();
              }}
              className="flex h-14 items-center justify-center rounded-2xl border border-white/5 bg-white/[0.02] text-[10px] font-black uppercase tracking-[0.2em] text-white transition-all hover:bg-white/[0.05]"
            >
              📸 HUD Link Mask
            </button>
            <a
              href={ogUrl}
              download
              className="col-span-2 flex h-14 items-center justify-center rounded-2xl border border-brand/20 bg-brand/10 text-[10px] font-black uppercase tracking-[0.2em] text-brand transition-all hover:bg-brand/20"
            >
              ⬇ Download Local Copy
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}


