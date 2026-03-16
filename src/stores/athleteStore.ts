import { create } from "zustand";
import type { Athlete } from "@/types/athlete";

type BuildStatus = "idle" | "building" | "ready" | "failed";

type AthleteStoreState = {
  currentAthlete: Athlete | null;
  buildStatus: BuildStatus;
  buildProgress: number;
  buildStage: string;
};

type AthleteStoreActions = {
  setAthlete: (athlete: Athlete | null) => void;
  setBuildStatus: (status: BuildStatus) => void;
  setBuildProgress: (progress: number) => void;
  setBuildStage: (stage: string) => void;
};

export const useAthleteStore = create<AthleteStoreState & AthleteStoreActions>(
  (set) => ({
    currentAthlete: null,
    buildStatus: "idle",
    buildProgress: 0,
    buildStage: "",

    setAthlete: (currentAthlete) => set({ currentAthlete }),
    setBuildStatus: (buildStatus) => set({ buildStatus }),
    setBuildProgress: (buildProgress) => set({ buildProgress }),
    setBuildStage: (buildStage) => set({ buildStage }),
  })
);


