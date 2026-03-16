import { create } from "zustand";
import type { ChatMessage, ChatMode } from "@/types/chat";

type ChatStoreState = {
  messages: ChatMessage[];
  isStreaming: boolean;
  streamingContent: string;
  selectedMode: ChatMode;
  selectedTimePeriod: string | null;
  conversationId: string | null;
};

type ChatStoreActions = {
  addMessage: (message: ChatMessage) => void;
  setStreaming: (isStreaming: boolean) => void;
  setStreamingContent: (content: string) => void;
  clearConversation: () => void;
  setMode: (mode: ChatMode) => void;
  setTimePeriod: (timePeriod: string | null) => void;
  setConversationId: (conversationId: string | null) => void;
};

export const useChatStore = create<ChatStoreState & ChatStoreActions>((set) => ({
  messages: [],
  isStreaming: false,
  streamingContent: "",
  selectedMode: "chat",
  selectedTimePeriod: null,
  conversationId: null,

  addMessage: (message) =>
    set((s) => ({
      messages: [...s.messages, message],
    })),
  setStreaming: (isStreaming) => set({ isStreaming }),
  setStreamingContent: (content) => set({ streamingContent: content }),
  clearConversation: () =>
    set({
      messages: [],
      isStreaming: false,
      streamingContent: "",
      conversationId: null,
    }),
  setMode: (mode) => set({ selectedMode: mode }),
  setTimePeriod: (selectedTimePeriod) => set({ selectedTimePeriod }),
  setConversationId: (conversationId) => set({ conversationId }),
}));


