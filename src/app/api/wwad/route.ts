import { auth } from "@clerk/nextjs/server";
import Anthropic from "@anthropic-ai/sdk";
import { getSupabaseServiceRoleClient } from "@/lib/supabase";
import { retrieveChunks } from "@/lib/pinecone";
import { buildSystemPrompt } from "@/lib/anthropic";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return new Response(JSON.stringify({ error: "Unauthenticated" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const body = (await req.json().catch(() => null)) as
    | { athleteSlug?: string; challenge?: string }
    | null;

  const athleteSlug = body?.athleteSlug?.trim();
  const challenge = body?.challenge?.trim();

  if (!athleteSlug || !challenge) {
    return new Response(JSON.stringify({ error: "Invalid payload" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const supabase = getSupabaseServiceRoleClient();
  const { data: athlete } = await supabase
    .from("athletes")
    .select("name, slug, sport, nationality, era, twin_voice_desc, mentor_focus, persona_json, status, accent_color")
    .eq("slug", athleteSlug)
    .single();

  if (!athlete || athlete.status !== "ready") {
    return new Response(JSON.stringify({ error: "Athlete not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  const chunks = await retrieveChunks(athleteSlug, challenge, 6);
  const system = buildSystemPrompt(athlete, athlete.persona_json, chunks, "wwad");

  const anthropicKey = process.env.ANTHROPIC_API_KEY;
  if (!anthropicKey) {
    return new Response(JSON.stringify({ error: "Missing AI key" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  const client = new Anthropic({ apiKey: anthropicKey });

  const resp = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: 1024,
    system,
    messages: [{ role: "user", content: challenge }],
  });

  const text =
    resp.content.find((c) => c.type === "text")?.text?.trim() ?? "";

  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  const actionLine = lines.length ? lines[lines.length - 1] : "";

  return new Response(
    JSON.stringify({
      response: text,
      actionLine,
      shareCardMeta: {
        athlete: athlete.name,
        quote: actionLine || text.slice(0, 200),
        color: athlete.accent_color ?? "#0EA5E9",
        mode: "wwad",
      },
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}

