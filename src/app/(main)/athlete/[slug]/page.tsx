import { getSupabaseServiceRoleClient } from "@/lib/supabase";
import { AthleteProfile } from "@/components/athlete/AthleteProfile";
import { AthleteSearchBar } from "@/components/athlete/AthleteSearchBar";
import { Suspense } from "react";

interface Athlete {
  id: string;
  slug: string;
  name: string;
  sport: string | null;
  nationality: string | null;
  era: string | null;
  accent_color: string;
  tagline: string | null;
  twin_voice_desc: string | null;
  mentor_focus: string | null;
  tags: string[] | null;
  persona_json: any;
  data_quality_score: number;
  image_url: string | null;
}

export default async function AthletePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  
  console.log(`[DEBUG] Athlete Profile: Fetching slug "${slug}"`);
  
  const supabase = getSupabaseServiceRoleClient();

  const { data: athlete, error } = await supabase
    .from("athletes")
    .select("*")
    .eq("slug", slug)
    .single();

  console.log(`[DEBUG] DB Response for "${slug}":`, { 
    found: !!athlete, 
    error: error?.message 
  });

  if (error || !athlete) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#0A0F1A] px-4">
        <div className="text-center space-y-6">
          <div className="text-[10px] font-black uppercase tracking-[0.5em] text-brand">
            [ERROR_404]: ATHLETE_NOT_FOUND
          </div>
          <h2 className="text-3xl font-[900] tracking-tighter text-white uppercase italic">
            Legend Not Located
          </h2>
          <p className="max-w-md text-xs font-medium text-slate-500 leading-relaxed">
            The neural matrix couldn't find a profile for <span className="text-white italic">"{slug}"</span>. 
            Try searching for another legend like <span className="text-brand">Virat Kohli</span> or <span className="text-brand">Kobe Bryant</span>.
          </p>
          <div className="mx-auto w-full max-w-lg mt-8">
            <AthleteSearchBar />
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="h-full">
      <Suspense fallback={<div className="h-full bg-[#0A0F1A] animate-pulse" />}>
        <AthleteProfile athlete={athlete as Athlete} />
      </Suspense>
    </main>
  );
}

