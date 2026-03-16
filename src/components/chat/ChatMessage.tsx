"use client";

import { useMemo, useState } from "react";
import type { ChatMessage as ChatMessageType } from "@/types/chat";

export function ChatMessage({
  message,
  accentColor,
  isStreaming,
  onShare,
}: {
  message: ChatMessageType;
  accentColor: string;
  isStreaming?: boolean;
  onShare?: (content: string) => void;
}) {
  const isUser = message.role === "user";
  const [hover, setHover] = useState(false);

  const time = useMemo(() => {
    const d = new Date();
    return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }, []);

  return (
    <div
      className={`group flex ${isUser ? "justify-end" : "justify-start"}`}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div
        className={[
          "relative max-w-[85%] px-6 py-4 text-sm leading-relaxed transition-all duration-300",
          isUser
            ? "rounded-2xl rounded-tr-sm bg-white/[0.03] border border-white/5 text-slate-300"
            : "rounded-2xl rounded-tl-sm bg-white/[0.01] border border-white/[0.02] text-white",
        ].join(" ")}
        style={
          isUser
            ? undefined
            : {
                borderLeft: `1px solid ${accentColor}`,
                boxShadow: `inset 4px 0 20px -10px ${accentColor}40`
              }
        }
      >
        <div className="font-medium tracking-wide">{message.content}</div>

        <div
          className={[
            "absolute -bottom-6 flex gap-3 text-[9px] font-black uppercase tracking-widest text-slate-600 opacity-0 transition-opacity",
            hover && !isStreaming ? "opacity-100" : "",
            isUser ? "right-2" : "left-2"
          ].join(" ")}
        >
          <span>{time}</span>
          {!isUser && onShare && (
            <button
              type="button"
              onClick={() => onShare(message.content)}
              className="hover:text-brand transition-colors"
            >
              RETRIEVE_QUOTE
            </button>
          )}
        </div>
      </div>
    </div>
  );
}


