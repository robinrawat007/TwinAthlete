"use client";

import Link from "next/link";
import { XPBar } from "@/components/gamification/XPBar";
import { useUserStore } from "@/stores/userStore";
import { SignInButton, UserButton, useUser } from "@clerk/nextjs";

export function TopNav() {
  const { xp, levelName, streakDays } = useUserStore();
  const { isLoaded, isSignedIn } = useUser();

  return (
    <header className="sticky top-0 z-40 bg-[#0A0F1A]/80 backdrop-blur-xl border-b border-white/5">
      <div className="flex h-12 items-center justify-between px-6">
        <div className="flex items-center gap-4">
          <div className="h-6 w-px bg-white/5" />
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden items-center gap-4 lg:flex">
             <div className="w-[160px]">
               <XPBar xp={xp} levelName={levelName} streakDays={streakDays} />
             </div>
             <div className="flex items-center gap-1.5 rounded-md bg-white/[0.03] px-2 py-1 border border-white/5 shrink-0">
               <span className="text-xs">🔥</span>
               <span className="font-heading text-[9px] font-[900] text-white uppercase tracking-tighter">{streakDays}D</span>
             </div>
          </div>

          <div className="h-4 w-px bg-white/10 mx-1 hidden lg:block" />

          {isLoaded && !isSignedIn && (
            <SignInButton mode="modal">
              <button
                className="flex h-8 items-center justify-center rounded-lg bg-brand px-4 text-[10px] font-black uppercase tracking-[0.1em] text-[#0A0F1A] transition-all hover:bg-brand-light active:scale-[0.95]"
              >
                Sign In
              </button>
            </SignInButton>
          )}

          {isLoaded && isSignedIn && (
            <UserButton 
              appearance={{
                elements: {
                  rootBox: "flex items-center",
                  userButtonTrigger: "h-8 w-8 rounded-lg border border-white/5 hover:border-white/20 transition-all focus:outline-none focus:ring-2 focus:ring-brand/50",
                  avatarBox: "h-full w-full rounded-lg"
                }
              }}
              userProfileMode="navigation"
              userProfileUrl="/profile"
            />
          )}
        </div>
      </div>
    </header>
  );
}
