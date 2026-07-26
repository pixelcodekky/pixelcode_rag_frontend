import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "./client";
import type { AskRequest, AskResponse } from "./types";

/**
 * POST /api/v1/chat/ask — docs §4.1
 * Used as the non-streaming fallback (see useChatStream for the primary,
 * streaming path used by the chat UI).
 */
export function useAskOnce() {
  return useMutation({
    mutationFn: (body: AskRequest) => apiRequest<AskResponse>("/api/v1/chat/ask", { method: "POST", body }),
  });
}
