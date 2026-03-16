import { getSupabaseClient } from "@/lib/supabase";
import { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = getSupabaseClient();
  const { data: athletes } = await supabase
    .from("athletes")
    .select("slug, updated_at")
    .eq("status", "ready");

  const athleteEntries: MetadataRoute.Sitemap = (athletes || []).map((a) => ({
    url: `https://twinathlete.io/athlete/${a.slug}`,
    lastModified: a.updated_at ? new Date(a.updated_at) : new Date(),
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [
    {
      url: "https://twinathlete.io",
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1,
    },
    {
      url: "https://twinathlete.io/discover",
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.8,
    },
    ...athleteEntries,
  ];
}
