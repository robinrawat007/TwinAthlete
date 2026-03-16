import { auth, currentUser } from "@clerk/nextjs/server";
import { getSupabaseServiceRoleClient } from "./supabase";

export type AppUser = {
  id: string;
  clerkId: string;
  email: string | null;
  name: string | null;
  avatarUrl: string | null;
  tier: string;
  xp: number;
  streakDays: number;
};

export async function getAuthenticatedAppUser(): Promise<AppUser | null> {
  const { userId } = await auth();

  if (!userId) {
    return null;
  }

  const [clerkUser, supabase] = await Promise.all([
    currentUser(),
    Promise.resolve(getSupabaseServiceRoleClient()),
  ]);

  if (!clerkUser) {
    return null;
  }

  const { data: dbUser } = await supabase
    .from("users")
    .select(
      "id, clerk_id, email, name, avatar_url, tier, xp, streak_days"
    )
    .eq("clerk_id", userId)
    .single();

  if (!dbUser) {
    return {
      id: clerkUser.id,
      clerkId: clerkUser.id,
      email: clerkUser.emailAddresses[0]?.emailAddress ?? null,
      name: clerkUser.fullName,
      avatarUrl: clerkUser.imageUrl ?? null,
      tier: "free",
      xp: 0,
      streakDays: 0,
    };
  }

  return {
    id: dbUser.id,
    clerkId: dbUser.clerk_id,
    email: dbUser.email,
    name: dbUser.name,
    avatarUrl: dbUser.avatar_url,
    tier: dbUser.tier,
    xp: dbUser.xp,
    streakDays: dbUser.streak_days,
  };
}

