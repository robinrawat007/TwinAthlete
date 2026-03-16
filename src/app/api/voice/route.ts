import { auth } from "@clerk/nextjs/server";
import { getSupabaseServiceRoleClient } from "@/lib/supabase";

export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return new Response(JSON.stringify({ error: "Unauthenticated" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const supabase = getSupabaseServiceRoleClient();
  const { data: dbUser } = await supabase
    .from("users")
    .select("tier")
    .eq("clerk_id", userId)
    .single();

  if ((dbUser?.tier ?? "free") !== "pro") {
    return new Response(
      JSON.stringify({ error: "Upgrade required", upgradeRequired: true }),
      { status: 403, headers: { "Content-Type": "application/json" } }
    );
  }

  const body = (await req.json().catch(() => null)) as
    | { text?: string; voiceId?: string; modelId?: string }
    | null;

  const text = body?.text?.trim();
  const voiceId = body?.voiceId?.trim();
  const modelId = body?.modelId?.trim() ?? "eleven_multilingual_v2";

  if (!text || !voiceId) {
    return new Response(JSON.stringify({ error: "Invalid payload" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return new Response(JSON.stringify({ error: "Voice service unavailable" }), {
      status: 503,
      headers: { "Content-Type": "application/json" },
    });
  }

  const elevenRes = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/stream`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text,
        model_id: modelId,
      }),
    }
  );

  if (!elevenRes.ok || !elevenRes.body) {
    return new Response(JSON.stringify({ error: "Voice synthesis failed" }), {
      status: 502,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(elevenRes.body, {
    status: 200,
    headers: {
      "Content-Type": "audio/mpeg",
      "Cache-Control": "no-store",
    },
  });
}

