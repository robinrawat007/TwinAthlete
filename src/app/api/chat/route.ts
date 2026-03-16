import { auth } from "@clerk/nextjs/server";
import { getRedis } from "@/lib/redis";
import { retrieveChunks } from "@/lib/pinecone";
import { buildSystemPrompt, streamTwinResponse } from "@/lib/anthropic";
import { getSupabaseServiceRoleClient } from "@/lib/supabase";
import { isoDateUTC } from "@/lib/utils";

type ChatMode = "chat" | "mentor" | "battle" | "timemachine" | "wwad";

function sseJson(data: unknown) {
  return `data: ${JSON.stringify(data)}\n\n`;
}

function flushWords(
  buffer: string,
  onWord: (word: string) => void
): { remaining: string } {
  const parts = buffer.split(/\s+/);
  if (parts.length <= 1) {
    return { remaining: buffer };
  }

  const completeWords = parts.slice(0, -1);
  for (const w of completeWords) {
    if (w) onWord(w);
  }

  const remaining = parts[parts.length - 1] ?? "";
  return { remaining };
}

console.log(">>> [INIT] Chat API Route File Loaded");

export async function POST(req: Request) {
  console.log(">>> [HIT] CHAT ROUTE HIT");
  console.log("[DEBUG] POST /api/chat - Request received");
  const { userId } = await auth();
  if (!userId) {
    return new Response(JSON.stringify({ error: "Unauthenticated" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  const body = (await req.json().catch(() => null)) as
    | {
        athleteSlug?: string;
        message?: string;
        mode?: ChatMode;
        timePeriod?: string | null;
        conversationId?: string | null;
        history?: Array<{ role: "user" | "assistant"; content: string }>;
      }
    | null;

  const athleteSlug = body?.athleteSlug?.trim();
  const userMessage = body?.message?.trim();
  const mode = (body?.mode ?? "chat") as ChatMode;
  const timePeriod = body?.timePeriod ?? undefined;
  const history = body?.history ?? [];

  if (!athleteSlug || !userMessage) {
    return new Response(JSON.stringify({ error: "Invalid payload" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const supabase = getSupabaseServiceRoleClient();
  const { data: dbUser } = await supabase
    .from("users")
    .select("id, tier, xp, streak_days")
    .eq("clerk_id", userId)
    .single();

  const userTier = dbUser?.tier ?? "free";
  const supabaseUserId = dbUser?.id ?? null;

  const redis = getRedis();
  const dayKey = isoDateUTC();
  const msgKey = `messages:count:${userId}:${dayKey}`;

  let usedToday = 0;
  try {
    usedToday = (await redis.get<number>(msgKey)) ?? 0;
  } catch (err) {
    console.error("[CRITICAL] Redis failure in chat rail:", err);
    // Fail safe: assume 0 used today if Redis is down, but log the failure
    usedToday = 0;
  }
  
  const limit = userTier === "free" ? 5 : Infinity;

  if (usedToday >= limit) {
    return new Response(
      JSON.stringify({ error: "Daily limit exceeded", upgradeRequired: true }),
      {
        status: 429,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  const { data: athlete } = await supabase
    .from("athletes")
    .select(
      "id, slug, name, sport, nationality, era, accent_color, tagline, twin_voice_desc, mentor_focus, tags, persona_json, status"
    )
    .eq("slug", athleteSlug)
    .single();

  if (!athlete || athlete.status !== "ready") {
    return new Response(JSON.stringify({ error: "Athlete not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  const retrieved = await retrieveChunks(athleteSlug, userMessage, 6);
  console.log(`[DEBUG] Pinecone: Retrieved ${retrieved.length} chunks for ${athleteSlug}`);
  
  const systemPrompt = buildSystemPrompt(
    athlete,
    athlete.persona_json,
    retrieved,
    mode,
    timePeriod ?? undefined
  );
  console.log(`[DEBUG] System Prompt: Length=${systemPrompt.length}, Mode=${mode}`);

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const encoder = new TextEncoder();
      controller.enqueue(encoder.encode(sseJson({ ready: true })));

      let pending = "";

      const sendWord = (w: string) => {
        controller.enqueue(encoder.encode(sseJson({ token: w })));
      };

      const onToken = (delta: string) => {
        pending += delta;
        const { remaining } = flushWords(pending, sendWord);
        pending = remaining;
      };

      const onComplete = async (finalText: string) => {
        if (pending.trim()) {
          sendWord(pending.trim());
        }

        const assistantText = finalText;

        try {
          let conversationId = body?.conversationId ?? null;

          if (!conversationId && supabaseUserId) {
            const { data: convo } = await supabase
              .from("conversations")
              .insert({
                user_id: supabaseUserId,
                athlete_id: athlete.id,
                mode,
                title: `${athlete.name} chat`,
              })
              .select("id")
              .single();
            conversationId = convo?.id ?? null;
          }

          let assistantMessageId: string | null = null;

          if (conversationId) {
            await supabase.from("messages").insert([
              {
                conversation_id: conversationId,
                role: "user",
                content: userMessage,
                tokens_used: null,
              },
              {
                conversation_id: conversationId,
                role: "assistant",
                content: assistantText,
                tokens_used: null,
              },
            ]);

            const { data: lastMsg } = await supabase
              .from("messages")
              .select("id")
              .eq("conversation_id", conversationId)
              .eq("role", "assistant")
              .order("created_at", { ascending: false })
              .limit(1)
              .single();
            assistantMessageId = lastMsg?.id ?? null;
          }

          await redis.set(msgKey, usedToday + 1, { ex: 60 * 60 * 48 });

          if (supabaseUserId) {
            await supabase
              .from("users")
              .update({
                xp: (dbUser?.xp ?? 0) + 2,
                streak_days: dbUser?.streak_days ?? 0,
              })
              .eq("id", supabaseUserId);
          }

          controller.enqueue(
            encoder.encode(
              sseJson({ done: true, messageId: assistantMessageId })
            )
          );
        } catch {
          controller.enqueue(encoder.encode(sseJson({ done: true })));
        } finally {
          controller.close();
        }
      };

      await streamTwinResponse(systemPrompt, history, userMessage, onToken, onComplete);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}

