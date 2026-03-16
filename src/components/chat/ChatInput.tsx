"use client";

import { useMemo, useState } from "react";

export function ChatInput({
  disabled,
  placeholder,
  onSend,
}: {
  disabled?: boolean;
  placeholder?: string;
  onSend: (text: string) => void | Promise<void>;
}) {
  const [text, setText] = useState("");
  const remaining = useMemo(() => 500 - text.length, [text.length]);

  async function submit() {
    const value = text.trim();
    if (!value) return;
    setText("");
    await onSend(value);
  }

  return (
    <div className="flex items-end gap-3">
      <div className="flex-1">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, 500))}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void submit();
            }
          }}
          disabled={disabled}
          placeholder={placeholder ?? "Message..."}
          className="h-12 w-full resize-none rounded-xl border border-border bg-bg-tertiary px-4 py-3 text-sm text-text-primary placeholder:text-text-muted outline-none focus:border-brand disabled:opacity-60"
          aria-label="Chat input"
        />
        <div className="mt-1 text-right text-[11px] text-text-muted">
          {remaining}
        </div>
      </div>
      <button
        type="button"
        onClick={() => void submit()}
        disabled={disabled || !text.trim()}
        className="h-12 rounded-xl bg-brand px-4 text-sm font-semibold text-bg-primary hover:bg-brand-dark disabled:opacity-50"
        aria-label="Send message"
      >
        Send
      </button>
    </div>
  );
}


