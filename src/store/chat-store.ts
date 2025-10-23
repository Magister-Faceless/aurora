import { create } from "zustand";
import { ChatMessage } from "@/lib/db/schemas";

interface ChatStore {
  // Messages
  messages: ChatMessage[];
  setMessages: (messages: ChatMessage[]) => void;
  addMessage: (message: ChatMessage) => void;
  updateMessage: (id: string, data: Partial<ChatMessage>) => void;
  removeMessage: (id: string) => void;
  clearMessages: () => void;

  // Input state
  input: string;
  setInput: (input: string) => void;

  // Streaming state
  isStreaming: boolean;
  setIsStreaming: (streaming: boolean) => void;

  // Current tool execution
  currentToolExecution: {
    toolName: string;
    status: "pending" | "executing" | "success" | "error";
  } | null;
  setCurrentToolExecution: (
    execution: ChatStore["currentToolExecution"]
  ) => void;
}

export const useChatStore = create<ChatStore>((set) => ({
  messages: [],
  input: "",
  isStreaming: false,
  currentToolExecution: null,

  setMessages: (messages) => set({ messages }),

  addMessage: (message) =>
    set((state) => ({
      messages: [...state.messages, message],
    })),

  updateMessage: (id, data) =>
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === id ? { ...m, ...data } : m
      ),
    })),

  removeMessage: (id) =>
    set((state) => ({
      messages: state.messages.filter((m) => m.id !== id),
    })),

  clearMessages: () => set({ messages: [] }),

  setInput: (input) => set({ input }),

  setIsStreaming: (streaming) => set({ isStreaming: streaming }),

  setCurrentToolExecution: (execution) =>
    set({ currentToolExecution: execution }),
}));
