import { auth } from "@clerk/nextjs/server";
import { getSupabaseServiceRoleClient } from "@/lib/supabase";
import { retrieveChunks } from "@/lib/pinecone";
import { generateBattleResponse } from "@/lib/anthropic";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return new Response(JSON.stringify({ error: "Unauthenticated" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const body = (await req.json().catch(() => null)) as
    | {
        athlete1Slug?: string;
        athlete2Slug?: string;
        topic?: string;
      }
    | null;

  const athlete1Slug = body?.athlete1Slug?.trim();
  const athlete2Slug = body?.athlete2Slug?.trim();
  const topic = body?.topic?.trim();

  if (!athlete1Slug || !athlete2Slug || !topic) {
    return new Response(JSON.stringify({ error: "Invalid payload" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const supabase = getSupabaseServiceRoleClient();

  const { data: dbUser } = await supabase
    .from("users")
    .select("id")
    .eq("clerk_id", userId)
    .single();

  if (!dbUser) {
    return new Response(JSON.stringify({ error: "User not found" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { data: athlete1 } = await supabase
    .from("athletes")
    .select("id, slug, name, status, persona_json, sport, era, nationality, twin_voice_desc, mentor_focus")
    .eq("slug", athlete1Slug)
    .single();

  const { data: athlete2 } = await supabase
    .from("athletes")
    .select("id, slug, name, status, persona_json, sport, era, nationality, twin_voice_desc, mentor_focus")
    .eq("slug", athlete2Slug)
    .single();

  if (!athlete1 || !athlete2 || athlete1.status !== "ready" || athlete2.status !== "ready") {
    return new Response(JSON.stringify({ error: "Athletes must be ready" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const [chunks1, chunks2] = await Promise.all([
    retrieveChunks(athlete1.slug, topic, 6),
    retrieveChunks(athlete2.slug, topic, 6),
  ]);

  const [resp1, resp2] = await Promise.all([
    generateBattleResponse(athlete1, chunks1, topic, athlete2.name),
    generateBattleResponse(athlete2, chunks2, topic, athlete1.name),
  ]);

  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data: battle, error } = await supabase
    .from("twin_battles")
    .insert({
      athlete1_id: athlete1.id,
      athlete2_id: athlete2.id,
      topic,
      athlete1_response: resp1,
      athlete2_response: resp2,
      created_by: dbUser.id,
      expires_at: expiresAt,
    })
    .select("*")
    .single();

  if (error || !battle) {
    return new Response(JSON.stringify({ error: "Failed to create battle" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(JSON.stringify({ battle }), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });
}

