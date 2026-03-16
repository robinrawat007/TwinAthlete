import { AthleteCard } from "@/components/athlete/AthleteCard";

export default function DiscoverPage() {
  return (
    <main className="min-h-screen bg-[#0A0F1A] p-10">
      <div className="flex items-center gap-4 mb-12">
        <h1 className="font-heading text-4xl font-[900] tracking-tighter text-white">
          DISCOVER<span className="text-brand">_DIVISION</span>
        </h1>
      </div>
      
      <div className="rounded-2xl border border-white/5 bg-white/[0.01] p-20 text-center backdrop-blur-3xl">
        <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600">
           Retreiving Global Athlete Index...
        </p>
      </div>
    </main>
  );
}

