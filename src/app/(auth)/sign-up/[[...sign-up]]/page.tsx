import { SignUp } from "@clerk/nextjs";

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0F172A] p-4 selection:bg-brand/20 selection:text-brand">
      <div className="mb-8 flex flex-col items-center text-center">
        <h1 className="font-heading text-4xl font-black italic tracking-tighter text-white uppercase italic">
          Twin<span className="text-brand">Athlete</span>
        </h1>
        <p className="mt-2 text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">
          Summon the digital souls of legends
        </p>
      </div>
      
      <SignUp 
        appearance={{
          elements: {
            rootBox: "mx-auto",
            card: "bg-[#1E293B] border border-white/5 shadow-2xl rounded-[2rem]",
            headerTitle: "font-heading text-xl font-bold text-white",
            headerSubtitle: "font-body text-xs text-slate-400",
            socialButtonsBlockButton: "bg-white/5 border border-white/10 hover:bg-white/10 transition-all text-white",
            socialButtonsBlockButtonText: "font-body text-xs",
            dividerLine: "bg-white/5",
            dividerText: "text-[10px] font-black uppercase tracking-widest text-slate-600",
            formFieldLabel: "text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2",
            formFieldInput: "bg-[#0F172A] border-white/10 text-white rounded-xl focus:border-brand/50 transition-all",
            formButtonPrimary: "bg-brand hover:bg-brand-dark transition-all text-[10px] font-black uppercase tracking-[0.2em] h-12 rounded-xl",
            footerActionText: "font-body text-xs text-slate-400",
            footerActionLink: "text-brand hover:text-brand-light font-bold",
            identityPreviewText: "text-white",
            identityPreviewEditButtonIcon: "text-brand"
          }
        }}
        routing="path"
        path="/sign-up"
      />
    </div>
  );
}
