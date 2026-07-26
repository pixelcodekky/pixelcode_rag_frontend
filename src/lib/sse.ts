import { ApiError } from "@/api/types";
import { getApiKey } from "@/lib/keyStore";
import { BASE_URL } from "@/api/client";

export interface SseCallbacks {
  onChunk: (text: string) => void;
  onDone: (sessionId: string | null) => void;
  onError: (err: ApiError) => void;
}

/**
 * Streams POST /api/v1/chat/ask-stream per docs §4.2.
 * Frame format from the server:
 *   data: <chunk>\n\n           -> answer token(s)
 *   event: done\ndata: \n\n     -> stream complete
 *   event: error\ndata: <msg>   -> stream failed mid-flight
 * The session id arrives via the X-Session-Id response header.
 */
export async function streamAsk(
  path: string,
  body: { question: string; sessionId?: string },
  signal: AbortSignal,
  callbacks: SseCallbacks
): Promise<void> {
  const apiKey = getApiKey();
  if (!apiKey) {
    callbacks.onError(new ApiError("unauthorized", "No API key configured."));
    return;
  }

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method: "POST",
      headers: {
        "X-Api-Key": apiKey,
        "Content-Type": "application/json",
        Accept: "text/event-stream",
      },
      body: JSON.stringify(body),
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      callbacks.onError(new ApiError("aborted", "Request cancelled."));
      return;
    }
    callbacks.onError(new ApiError("network", "Could not reach the RagBot API."));
    return;
  }

  if (!res.ok || !res.body) {
    if (res.status === 401) {
      callbacks.onError(new ApiError("unauthorized", "Missing or invalid API key.", 401));
    } else if (res.status === 429) {
      const retry = res.headers.get("Retry-After");
      callbacks.onError(
        new ApiError("rate_limited", "Rate limit exceeded (20 req/min).", 429, retry ? Number(retry) : undefined)
      );
    } else {
      callbacks.onError(new ApiError("server_error", `Stream failed with status ${res.status}.`, res.status));
    }
    return;
  }

  const sessionId = res.headers.get("X-Session-Id");
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    // eslint-disable-next-line no-constant-condition
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });

      // SSE frames are separated by a blank line.
      const frames = buffer.split("\n\n");
      buffer = frames.pop() ?? "";

      for (const frame of frames) {
        const lines = frame.split("\n");
        let eventType = "message";
        let data = "";
        for (const line of lines) {
          if (line.startsWith("event:")) eventType = line.slice(6).trim();
          else if (line.startsWith("data:")) data += line.slice(5).replace(/^ /, "");
        }

        if (eventType === "done") {
          callbacks.onDone(sessionId);
          return;
        }
        if (eventType === "error") {
          callbacks.onError(new ApiError("server_error", data || "Stream error."));
          return;
        }
        if (data) callbacks.onChunk(data);
      }
    }
    callbacks.onDone(sessionId);
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      callbacks.onError(new ApiError("aborted", "Request cancelled."));
    } else {
      callbacks.onError(new ApiError("network", "Connection lost while streaming."));
    }
  }
}
