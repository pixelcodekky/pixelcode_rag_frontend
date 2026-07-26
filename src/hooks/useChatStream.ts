import { useCallback, useRef } from "react";
import { streamAsk } from "@/lib/sse";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  assistantChunkAppended,
  assistantMessageCompleted,
  assistantMessageFailed,
  assistantPlaceholderAdded,
  userMessageSent,
} from "@/store/slices/chatSlice";
import { toastShown } from "@/store/slices/uiSlice";
import { locked } from "@/store/slices/authSlice";
import { ApiError } from "@/api/types";
import { useAskOnce } from "@/api/chatApi";

const CHAT_STREAM_PATH = "/api/v1/chat/ask-stream";

function describeError(err: ApiError): string {
  switch (err.kind) {
    case "unauthorized":
      return "Your API key was rejected. Please re-enter it.";
    case "rate_limited":
      return err.retryAfterSeconds
        ? `Rate limit hit — try again in ${err.retryAfterSeconds}s (20 questions/min allowed).`
        : "Rate limit hit — you can ask up to 20 questions per minute.";
    case "bad_request":
      return "That request wasn't valid — try rephrasing your question.";
    case "network":
      return "Couldn't reach RagBot. Check your connection or API base URL.";
    case "aborted":
      return "Stopped.";
    default:
      return err.message || "Something went wrong while getting your answer.";
  }
}

export function useChatStream() {
  const dispatch = useAppDispatch();
  const sessionId = useAppSelector((s) => s.chat.sessionId);
  const useStreaming = useAppSelector((s) => s.chat.useStreaming);
  const abortRef = useRef<AbortController | null>(null);
  const askOnce = useAskOnce();

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const send = useCallback(
    async (question: string) => {
      const trimmed = question.trim();
      if (!trimmed) return;

      dispatch(userMessageSent(trimmed));
      // prepare() assigns the id internally; read it off the dispatched action.
      const action = dispatch(assistantPlaceholderAdded());
      const id = action.payload.id;

      if (!useStreaming) {
        try {
          const res = await askOnce.mutateAsync({ question: trimmed, sessionId: sessionId ?? undefined });
          dispatch(assistantChunkAppended({ id, chunk: res.answer }));
          dispatch(assistantMessageCompleted({ id, sessionId: res.sessionId }));
        } catch (err) {
          const apiErr = err instanceof ApiError ? err : new ApiError("network", "Request failed.");
          dispatch(assistantMessageFailed({ id, errorMessage: describeError(apiErr) }));
          if (apiErr.kind === "unauthorized") dispatch(locked("Your API key was rejected."));
          dispatch(toastShown(describeError(apiErr), "error"));
        }
        return;
      }

      const controller = new AbortController();
      abortRef.current = controller;

      await streamAsk(
        CHAT_STREAM_PATH,
        { question: trimmed, sessionId: sessionId ?? undefined },
        controller.signal,
        {
          onChunk: (chunk) => dispatch(assistantChunkAppended({ id, chunk })),
          onDone: (streamSessionId) => {
            dispatch(assistantMessageCompleted({ id, sessionId: streamSessionId }));
          },
          onError: (err) => {
            if (err.kind === "aborted") {
              dispatch(assistantMessageCompleted({ id }));
              return;
            }
            dispatch(assistantMessageFailed({ id, errorMessage: describeError(err) }));
            if (err.kind === "unauthorized") dispatch(locked("Your API key was rejected."));
            dispatch(toastShown(describeError(err), "error"));
          },
        }
      );
    },
    [dispatch, sessionId, useStreaming, askOnce]
  );

  return { send, stop };
}
