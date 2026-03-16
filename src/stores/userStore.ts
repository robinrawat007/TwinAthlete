import { create } from "zustand";
import type { Badge, Tier, User } from "@/types/user";

type UserStoreState = {
  user: User | null;
  tier: Tier;
  messagesRemainingToday: number;
  xp: number;
  level: number;
  levelName: string;
  streakDays: number;
  pendingBadges: Badge[];
};

type UserStoreActions = {
  setUser: (user: User | null) => void;
  incrementXP: (xpDelta: number) => void;
  updateTier: (tier: Tier) => void;
  decrementMessages: (count?: number) => void;
  addBadge: (badge: Badge) => void;
  clearBadges: () => void;
  setMessagesRemainingToday: (remaining: number) => void;
  setLevel: (level: number, levelName: string) => void;
  setStreakDays: (days: number) => void;
};

export const useUserStore = create<UserStoreState & UserStoreActions>((set) => ({
  user: null,
  tier: "free",
  messagesRemainingToday: 5,
  xp: 0,
  level: 1,
  levelName: "Fan",
  streakDays: 0,
  pendingBadges: [],

  setUser: (user) => set({ user }),
  incrementXP: (xpDelta) => set((s) => ({ xp: Math.max(0, s.xp + xpDelta) })),
  updateTier: (tier) => set({ tier }),
  decrementMessages: (count = 1) =>
    set((s) => ({
      messagesRemainingToday: Math.max(0, s.messagesRemainingToday - count),
    })),
  addBadge: (badge) =>
    set((s) => ({
      pendingBadges: [...s.pendingBadges, badge],
    })),
  clearBadges: () => set({ pendingBadges: [] }),
  setMessagesRemainingToday: (messagesRemainingToday) =>
    set({ messagesRemainingToday }),
  setLevel: (level, levelName) => set({ level, levelName }),
  setStreakDays: (streakDays) => set({ streakDays }),
}));


