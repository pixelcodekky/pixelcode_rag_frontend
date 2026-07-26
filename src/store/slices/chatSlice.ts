import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";

export type MessageRole = "user" | "assistant" | "system";
export type MessageStatus = "pending" | "streaming" | "complete" | "error";

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  status: MessageStatus;
  errorMessage?: string;
  createdAt: number;
}

interface ChatState {
  sessionId: string | null;
  messages: ChatMessage[];
  isAwaitingResponse: boolean;
  useStreaming: boolean;
}

const initialState: ChatState = {
  sessionId: null,
  messages: [],
  isAwaitingResponse: false,
  useStreaming: true,
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    userMessageSent: {
      reducer(state, action: PayloadAction<ChatMessage>) {
        state.messages.push(action.payload);
        state.isAwaitingResponse = true;
      },
      prepare(content: string) {
        return {
          payload: {
            id: nanoid(),
            role: "user" as const,
            content,
            status: "complete" as const,
            createdAt: Date.now(),
          },
        };
      },
    },
    assistantPlaceholderAdded: {
      reducer(state, action: PayloadAction<ChatMessage>) {
        state.messages.push(action.payload);
      },
      prepare() {
        return {
          payload: {
            id: nanoid(),
            role: "assistant" as const,
            content: "",
            status: "pending" as const,
            createdAt: Date.now(),
          },
        };
      },
    },
    assistantChunkAppended(state, action: PayloadAction<{ id: string; chunk: string }>) {
      const msg = state.messages.find((m) => m.id === action.payload.id);
      if (msg) {
        msg.content += action.payload.chunk;
        msg.status = "streaming";
      }
    },
    assistantMessageCompleted(state, action: PayloadAction<{ id: string; sessionId?: string | null }>) {
      const msg = state.messages.find((m) => m.id === action.payload.id);
      if (msg) msg.status = "complete";
      state.isAwaitingResponse = false;
      if (action.payload.sessionId) state.sessionId = action.payload.sessionId;
    },
    assistantMessageFailed(state, action: PayloadAction<{ id: string; errorMessage: string }>) {
      const msg = state.messages.find((m) => m.id === action.payload.id);
      if (msg) {
        msg.status = "error";
        msg.errorMessage = action.payload.errorMessage;
      }
      state.isAwaitingResponse = false;
    },
    conversationReset(state) {
      state.sessionId = null;
      state.messages = [];
      state.isAwaitingResponse = false;
    },
    streamingPreferenceSet(state, action: PayloadAction<boolean>) {
      state.useStreaming = action.payload;
    },
  },
});

export const {
  userMessageSent,
  assistantPlaceholderAdded,
  assistantChunkAppended,
  assistantMessageCompleted,
  assistantMessageFailed,
  conversationReset,
  streamingPreferenceSet,
} = chatSlice.actions;

export default chatSlice.reducer;
