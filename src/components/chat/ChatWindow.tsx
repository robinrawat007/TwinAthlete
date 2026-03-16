import { useEffect, useMemo, useRef, useState } from "react";
import { useUser } from "@clerk/nextjs";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ChatMessage } from "./ChatMessage";
import { TypingIndicator } from "./TypingIndicator";
import { ChatInput } from "./ChatInput";
import type { ChatMode, ChatMessage as ChatMessageType } from "@/types/chat";
import { useChatStore } from "@/stores/chatStore";
import { ShareableCard } from "./ShareableCard";

type AthleteHeader = {
  slug: string;
  name: string;
  accentColor: string;
};

const STARTERS = [
  "What do you obsess over in training?",
  "What’s one mistake you learned the most from?",
  "How do you handle pressure when it’s loud?",
];

function parseSseLines(
  chunk: string,
  onEvent: (data: unknown) => void
): string {
  const lines = chunk.split("\n\n");
  const complete = lines.slice(0, -1);
  for (const block of complete) {
    const line = block
      .split("\n")
      .find((l) => l.startsWith("data: "));
    if (!line) continue;
    try {
      onEvent(JSON.parse(line.slice(6)));
    } catch {
      // ignore
    }
  }
  return lines[lines.length - 1] ?? "";
}

export function ChatWindow({
  athlete,
}: {
  athlete: AthleteHeader;
}) {
  const {
    messages,
    isStreaming,
    streamingContent,
    selectedMode,
    selectedTimePeriod,
    conversationId,
    addMessage,
    setStreaming,
    setStreamingContent,
    setConversationId,
  } = useChatStore();

  const listRef = useRef<HTMLDivElement | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [shareQuote, setShareQuote] = useState("");
  const [error, setError] = useState<string | null>(null);

  const accentStyle = useMemo(
    () => ({ ["--athlete-accent" as string]: athlete.accentColor }),
    [athlete.accentColor]
  );

  const { isSignedIn } = useUser();
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, streamingContent]);

  async function sendMessage(text: string) {
    if (!isSignedIn) {
      setAuthModalOpen(true);
      return;
    }
    setError(null);
// ... partial replacement to avoid long blocks if possible
    const userMsg: ChatMessageType = {
      id: crypto.randomUUID(),
      role: "user",
      content: text,
    };
    addMessage(userMsg);

    setStreaming(true);
    setStreamingContent("");

    const history = messages.map((m) => ({
      role: m.role === "user" ? ("user" as const) : ("assistant" as const),
      content: m.content,
    }));

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          athleteSlug: athlete.slug,
          message: text,
          mode: selectedMode as ChatMode,
          timePeriod: selectedTimePeriod,
          conversationId,
          history,
        }),
      });

      if (!res.ok || !res.body) {
        const j = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(j?.error ?? "Chat request failed");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let assistantText = "";
      let assistantMessageId: string | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        buffer = parseSseLines(buffer, (evt) => {
          const e = evt as { token?: string; done?: boolean; messageId?: string };
          if (e.token) {
            assistantText += (assistantText ? " " : "") + e.token;
            setStreamingContent(assistantText);
          }
          if (e.done) {
            assistantMessageId = e.messageId ?? null;
          }
        });
      }

      const finalMsg: ChatMessageType = {
        id: assistantMessageId ?? crypto.randomUUID(),
        role: "athlete",
        content: assistantText || streamingContent,
      };
      addMessage(finalMsg);
      setStreaming(false);
      setStreamingContent("");

      if (assistantMessageId && !conversationId) {
        setConversationId("unknown");
      }
    } catch (err) {
      setStreaming(false);
      setStreamingContent("");
      setError(err instanceof Error ? err.message : "Chat failed");
    }
  }

  function onShare(content: string) {
    setShareQuote(content);
    setShareOpen(true);
  }

  return (
    <div className="flex h-[calc(100vh-140px)] flex-col locker-room-ambient" style={accentStyle}>
      {/* Intimate Header */}
      <div className="flex items-center justify-between px-8 py-6">
        <div>
          <h2 className="text-sm font-black uppercase tracking-[0.3em] text-white">
            SESSION // <span style={{ color: athlete.accentColor }}>{athlete.name}</span>
          </h2>
          <div className="mt-1 text-[10px] font-bold uppercase tracking-widest text-slate-600">
            Neural Matrix Active • High Fidelity
          </div>
        </div>
        <div className="rounded-full border border-white/5 bg-white/[0.02] px-4 py-1.5 text-[9px] font-black uppercase tracking-[0.2em] text-slate-500">
          {selectedMode} Mode
        </div>
      </div>

      <div ref={listRef} className="flex-1 overflow-y-auto px-8 py-4 space-y-8 scroll-smooth scrollbar-hide">
        {messages.length === 0 && !isStreaming ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-20 max-w-xl"
          >
            <div className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-600">Retrieval Starters</div>
            <div className="mt-4 flex flex-col gap-3">
              {STARTERS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => sendMessage(s)}
                  className="w-fit rounded-2xl border border-white/5 bg-white/[0.02] px-6 py-4 text-left text-sm font-bold text-white transition-all hover:border-brand/40 hover:bg-white/[0.05] hover:pl-8 active:scale-[0.98]"
                >
                  {s}
                </button>
              ))}
            </div>
          </motion.div>
        ) : null}

        <div className="space-y-8 pb-10">
          {messages.map((m) => (
            <ChatMessage
              key={m.id}
              message={m}
              accentColor={athlete.accentColor}
              onShare={onShare}
            />
          ))}

          {isStreaming ? (
            <div className="space-y-4">
              <ChatMessage
                message={{
                  id: "stream",
                  role: "athlete",
                  content: streamingContent,
                }}
                accentColor={athlete.accentColor}
                isStreaming
                onShare={onShare}
              />
              <TypingIndicator accentColor={athlete.accentColor} />
            </div>
          ) : null}
        </div>

        {error ? (
          <div className="mt-4 rounded-2xl border border-error/20 bg-error/5 p-4 text-xs font-bold uppercase tracking-widest text-error/80">
            [CONNECTION_LOST]: {error}
          </div>
        ) : null}
      </div>

      {/* Fluid Input Area */}
      <div className="p-8">
        <div className="relative rounded-[2rem] border border-white/10 bg-white/[0.02] p-2 backdrop-blur-xl transition-all focus-within:border-brand/30 focus-within:shadow-[0_0_50px_rgba(14,165,233,0.1)]">
          <ChatInput
            disabled={isStreaming}
            placeholder={
              selectedMode === "mentor"
                ? "What are you working on right now?"
                : "Message Legend..."
            }
            onSend={sendMessage}
          />
        </div>
      </div>

      <ShareableCard
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        athleteName={athlete.name}
        quote={shareQuote}
        accentColor={athlete.accentColor}
        mode={selectedMode}
      />

      <AuthRequirementModal 
        open={authModalOpen} 
        onClose={() => setAuthModalOpen(false)} 
      />
    </div>
  );
}

function AuthRequirementModal({ open, onClose }: { open: boolean, onClose: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0A0F1A]/90 p-4 backdrop-blur-2xl">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md overflow-hidden rounded-[2.5rem] border border-white/10 bg-[#1E293B] shadow-[0_40px_100px_rgba(0,0,0,0.8)]"
      >
        <div className="p-10 text-center">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand/10 border border-brand/20">
            <span className="text-3xl">🛡️</span>
          </div>
          <h2 className="font-heading text-2xl font-black italic tracking-tighter text-white uppercase italic">
            Sign in to talk to legends
          </h2>
          <p className="mt-4 text-xs font-medium text-slate-400 leading-relaxed">
            Create a free account to start chatting with any athlete in history. 
            Summon the digital souls of legends and learn from the best.
          </p>
          
          <div className="mt-10 flex flex-col gap-3">
            <Link
              href="/sign-up"
              className="flex h-14 items-center justify-center rounded-2xl bg-brand text-[10px] font-black uppercase tracking-[0.2em] text-[#0A0F1A] transition-all hover:bg-brand-light active:scale-[0.98]"
            >
              Create Free Account
            </Link>
            <Link
              href="/sign-in"
              className="flex h-14 items-center justify-center rounded-2xl border border-white/5 bg-white/[0.02] text-[10px] font-black uppercase tracking-[0.2em] text-white transition-all hover:bg-white/[0.05] active:scale-[0.98]"
            >
              Sign In to Profile
            </Link>
          </div>
          
          <button 
            onClick={onClose}
            className="mt-8 text-[10px] font-black uppercase tracking-[0.2em] text-slate-600 hover:text-slate-400 transition-colors"
          >
            Maybe Later
          </button>
        </div>
      </motion.div>
    </div>
  );
}


