export type User = {
  id: string;
  name: string | null;
  email: string | null;
};

export type Tier = "free" | "pro" | "creator";

export type Badge = {
  badge_id: string;
  badge_name: string;
  badge_description: string;
  athlete_id?: string | null;
  xp: number;
};

