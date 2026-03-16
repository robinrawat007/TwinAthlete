import { getSupabaseServiceRoleClient } from "@/lib/supabase";

export async function GET(
  _req: Request,
  ctx: { params: Promise<{ slug: string }> }
) {
  const { slug } = await ctx.params;
  const supabase = getSupabaseServiceRoleClient();

  const { data: athlete } = await supabase
    .from("athletes")
    .select("id")
    .eq("slug", slug)
    .single();

  if (!athlete) {
    return new Response(JSON.stringify({ error: "Not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { data: job } = await supabase
    .from("pipeline_jobs")
    .select("status, current_stage, progress_pct, error_message, created_at")
    .eq("athlete_id", athlete.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!job) {
    return new Response(
      JSON.stringify({
        status: "queued",
        current_stage: null,
        progress_pct: 0,
        error_message: null,
      }),
      { status: 200, headers: { "Content-Type": "application/json" } }
    );
  }

  return new Response(
    JSON.stringify({
      status: job.status,
      current_stage: job.current_stage,
      progress_pct: job.progress_pct,
      error_message: job.error_message,
    }),
    { status: 200, headers: { "Content-Type": "application/json" } }
  );
}

