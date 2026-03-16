import { fetchYoutubeChunks } from "./youtube";
import { fetchNewsChunks } from "./news";
import { fetchWikiChunks } from "./wiki";
import { fetchBookChunks } from "./books";
import { chunkText } from "./chunker";
import { extractPersonaJSON } from "./persona";
import { storeChunks } from "../pinecone";
import { getSupabaseServiceRoleClient } from "../supabase";

const STAGE_PROGRESS = {
  youtube: 15,
  news: 30,
  wikipedia: 40,
  books: 50,
  embeddings: 75,
  persona: 90,
  complete: 100,
} as const;

type StageKey = keyof typeof STAGE_PROGRESS;

async function updatePipelineJob(
  athleteId: string,
  stage: StageKey,
  fields: Record<string, unknown> = {}
) {
  const supabase = getSupabaseServiceRoleClient();

  await supabase
    .from("pipeline_jobs")
    .update({
      current_stage: stage,
      progress_pct: STAGE_PROGRESS[stage],
      ...fields,
    })
    .eq("athlete_id", athleteId)
    .order("created_at", { ascending: false })
    .limit(1);
}

async function markPipelineFailed(athleteId: string, errorMessage: string) {
  const supabase = getSupabaseServiceRoleClient();

  await supabase
    .from("pipeline_jobs")
    .update({
      status: "failed",
      error_message: errorMessage,
    })
    .eq("athlete_id", athleteId);

  await supabase
    .from("athletes")
    .update({ status: "failed" })
    .eq("id", athleteId);
}

export async function buildAthleteTwin(
  athleteName: string,
  athleteId: string
): Promise<void> {
  const supabase = getSupabaseServiceRoleClient();

  const { data: athlete } = await supabase
    .from("athletes")
    .select("slug")
    .eq("id", athleteId)
    .single();

  const athleteSlug: string = athlete?.slug ?? athleteName.toLowerCase();

  try {
    await updatePipelineJob(athleteId, "youtube");
    const youtubeChunks = await fetchYoutubeChunks(athleteName);

    await updatePipelineJob(athleteId, "news", {
      sources_found: ["youtube"],
    });
    const newsChunks = await fetchNewsChunks(athleteName);

    await updatePipelineJob(athleteId, "wikipedia", {
      sources_found: ["youtube", "news"],
    });
    const wikiChunks = await fetchWikiChunks(athleteName);

    await updatePipelineJob(athleteId, "books", {
      sources_found: ["youtube", "news", "wikipedia"],
    });
    const bookChunks = await fetchBookChunks(athleteName);

    const allChunks = [
      ...youtubeChunks,
      ...newsChunks,
      ...wikiChunks,
      ...bookChunks,
    ];

    const combinedText = allChunks.map((c) => c.text).join("\n\n");

    await updatePipelineJob(athleteId, "embeddings");

    const chunked = chunkText(combinedText, 400, 50);

    await storeChunks(
      athleteSlug,
      chunked.map((chunk, index) => {
        const sourceMeta = allChunks[index] ?? allChunks[0];

        return {
          text: chunk.text,
          source: sourceMeta?.source ?? "",
          sourceType: sourceMeta?.sourceType ?? "unknown",
          date: sourceMeta?.date ?? null,
        };
      })
    );

    const totalChunks = chunked.length;

    const topForPersona = chunked.slice(0, 50).map((c) => c.text);

    await updatePipelineJob(athleteId, "persona");

    const persona = await extractPersonaJSON(athleteName, topForPersona);

    const dataQualityScore = persona.dataQualityScore ?? 0;

    await supabase
      .from("athletes")
      .update({
        persona_json: persona,
        data_quality_score: dataQualityScore,
        total_chunks: totalChunks,
        status: "ready",
        last_ingested_at: new Date().toISOString(),
      })
      .eq("id", athleteId);

    await updatePipelineJob(athleteId, "complete", {
      status: "complete",
      completed_at: new Date().toISOString(),
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown pipeline error";
    await markPipelineFailed(athleteId, message);
  }
}


