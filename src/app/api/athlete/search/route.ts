import { getSupabaseServiceRoleClient } from "@/lib/supabase";
import { slugify } from "@/lib/utils";
import { buildAthleteTwin } from "@/lib/pipeline/orchestrator";

export async function GET(req: Request) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q")?.trim();

  if (!q) {
    return new Response(JSON.stringify({ error: "Missing query" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const supabase = getSupabaseServiceRoleClient();

  const { data: existing } = await supabase
    .from("athletes")
    .select(
      "id, slug, name, sport, nationality, era, accent_color, tagline, twin_voice_desc, mentor_focus, tags, persona_json, data_quality_score, total_chunks, status"
    )
    .ilike("name", `%${q}%`)
    .order("search_count", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (existing) {
    if (existing.status === "ready") {
      return new Response(JSON.stringify({ status: "ready", athlete: existing }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({ status: "building", athleteId: existing.id, slug: existing.slug }),
      {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }
    );
  }

  const slug = slugify(q);

  const { data: createdAthlete, error: athleteError } = await supabase
    .from("athletes")
    .insert({
      slug,
      name: q,
      status: "building",
      search_count: 1,
    })
    .select("id, slug")
    .single();

  if (athleteError || !createdAthlete) {
    return new Response(JSON.stringify({ error: "Failed to create athlete" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }

  await supabase.from("pipeline_jobs").insert({
    athlete_id: createdAthlete.id,
    status: "queued",
    current_stage: "youtube",
    progress_pct: 0,
    started_at: new Date().toISOString(),
  });

  void buildAthleteTwin(q, createdAthlete.id);

  return new Response(
    JSON.stringify({
      status: "building",
      athleteId: createdAthlete.id,
      slug: createdAthlete.slug,
    }),
    {
      status: 200,
      headers: { "Content-Type": "application/json" },
    }
  );
}

