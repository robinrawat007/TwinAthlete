"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { motion } from "framer-motion";
import { UserButton } from "@clerk/nextjs";

import { Home, Search, Users, Settings, Crown } from "lucide-react";

export function Sidebar() {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Neural Home", icon: <Home size={20} /> },
    { href: "/search", label: "Athlete Link", icon: <Search size={20} /> },
    { href: "/trending", label: "Global Talent", icon: <Users size={20} /> },
    { href: "/settings", label: "System Config", icon: <Settings size={20} /> },
  ];

  return (
    <aside className="fixed left-0 top-0 bottom-0 z-50 hidden w-16 flex-col border-r border-white/5 bg-[#080C14] transition-all duration-300 hover:w-64 lg:flex group/sidebar">
      {/* Top Section / Logo */}
      <div className="flex h-14 items-center px-4">
        <Link href="/" className="flex items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-base">
            🏆
          </div>
          <span className="truncate font-heading text-xs font-black uppercase tracking-[0.2em] text-white opacity-0 transition-opacity duration-300 group-hover/sidebar:opacity-100">
            TWIN_ATHLETE
          </span>
        </Link>
      </div>

      {/* Nav Links */}
      <nav className="mt-4 flex-1 space-y-1 px-2">
        {links.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={[
                "group relative flex h-10 items-center gap-4 rounded-xl px-3 transition-all duration-200",
                active
                  ? "bg-white/5 text-white"
                  : "text-slate-400 hover:bg-white/[0.03] hover:text-white",
              ].join(" ")}
            >
              <span className={`text-lg shrink-0 transition-transform ${active ? "opacity-100" : "opacity-60"}`}>
                {link.icon}
              </span>
              <span className="truncate text-[10px] font-black uppercase tracking-widest opacity-0 transition-opacity duration-300 group-hover/sidebar:opacity-100">
                {link.label}
              </span>
              {active && (
                <div className="absolute left-0 h-4 w-1 rounded-full bg-brand shadow-[0_0_10px_rgba(14,165,233,1)] group-hover/sidebar:h-6" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-white/5 p-2 pb-6">
        <Link href="/pro" className="group flex h-10 items-center gap-4 rounded-xl px-3 text-slate-400 transition-all hover:bg-brand/10 hover:text-brand">
           <span className="shrink-0">
             <Crown size={20} className="transition-transform group-hover:scale-110" />
           </span>
           <span className="truncate text-[10px] font-black uppercase tracking-widest opacity-0 transition-opacity duration-300 group-hover/sidebar:opacity-100">
             UPGRADE PRO
           </span>
        </Link>
      </div>
    </aside>
  );
}

