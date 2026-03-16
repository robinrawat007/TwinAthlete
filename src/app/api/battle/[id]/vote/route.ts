import { auth } from "@clerk/nextjs/server";
import { getRedis } from "@/lib/redis";
import { getSupabaseServiceRoleClient } from "@/lib/supabase";

export async function POST(
  req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { userId } = await auth();
  if (!userId) {
    return new Response(JSON.stringify({ error: "Unauthenticated" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { id: battleId } = await ctx.params;
  const body = (await req.json().catch(() => null)) as
    | { voteFor?: "athlete1" | "athlete2" }
    | null;

  const voteFor = body?.voteFor;
  if (!voteFor) {
    return new Response(JSON.stringify({ error: "Invalid payload" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const redis = getRedis();
  const voteKey = `battle:vote:${battleId}:${userId}`;
  
  let already = null;
  try {
    already = await redis.get(voteKey);
  } catch (err) {
    console.error("[CRITICAL] Redis failure in battle vote rail:", err);
    // On Redis failure, we log but allow the vote to proceed to avoid blocking the user
    // The DB will be the source of truth, though duplicate voting might temporarily occur
  }

  if (already) {
    return new Response(JSON.stringify({ error: "Already voted" }), {
      status: 409,
      headers: { "Content-Type": "application/json" },
    });
  }

  const supabase = getSupabaseServiceRoleClient();

  const { data: current } = await supabase
    .from("twin_battles")
    .select("votes_athlete1, votes_athlete2")
    .eq("id", battleId)
    .single();

  if (!current) {
    return new Response(JSON.stringify({ error: "Battle not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  const next1 =
    voteFor === "athlete1"
      ? (current.votes_athlete1 ?? 0) + 1
      : current.votes_athlete1 ?? 0;
  const next2 =
    voteFor === "athlete2"
      ? (current.votes_athlete2 ?? 0) + 1
      : current.votes_athlete2 ?? 0;

  const { data: updated } = await supabase
    .from("twin_battles")
    .update({ votes_athlete1: next1, votes_athlete2: next2 })
    .eq("id", battleId)
    .select("votes_athlete1, votes_athlete2")
    .single();

  const total = (updated?.votes_athlete1 ?? 0) + (updated?.votes_athlete2 ?? 0);
  const pct1 =
    total > 0 ? Math.round(((updated?.votes_athlete1 ?? 0) / total) * 100) : 0;
  const pct2 = total > 0 ? 100 - pct1 : 0;

  await redis.set(voteKey, "1", { ex: 60 * 60 * 24 * 7 });

  return new Response(
    JSON.stringify({
      votes_athlete1: updated?.votes_athlete1 ?? 0,
      votes_athlete2: updated?.votes_athlete2 ?? 0,
      pct_athlete1: pct1,
      pct_athlete2: pct2,
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}

