import type { ChatMessage } from "@/store/slices/chatSlice";

export function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end animate-rise">
        <div className="max-w-[75%] bg-signal/15 border border-signal/25 rounded-2xl rounded-tr-sm px-4 py-2.5 text-sm text-ink leading-relaxed">
          {message.content}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-start animate-rise">
      <div className="max-w-[75%] space-y-1.5">
        <div className="flex items-center gap-1.5 pl-1">
          <span
            className={`h-1.5 w-1.5 rounded-full bg-beacon ${
              message.status === "streaming" || message.status === "pending" ? "animate-beacon" : ""
            }`}
          />
          <span className="text-[11px] text-ink-faint tracking-wide uppercase">
            {message.status === "error" ? "Answer failed" : "Grounded in your documents"}
          </span>
        </div>

        <div
          className={`rounded-2xl rounded-tl-sm px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
            message.status === "error"
              ? "bg-bad/10 border border-bad/30 text-ink"
              : "bg-bg-surface border border-border text-ink"
          }`}
        >
          {message.status === "pending" ? (
            <ThinkingDots />
          ) : (
            <>
              {message.content}
              {message.status === "streaming" && <span className="inline-block w-1.5 h-4 ml-0.5 -mb-0.5 bg-beacon/70 animate-blink" />}
            </>
          )}
          {message.status === "error" && message.errorMessage && (
            <p className="mt-1 text-xs text-bad">{message.errorMessage}</p>
          )}
        </div>
      </div>
    </div>
  );
}

function ThinkingDots() {
  return (
    <span className="inline-flex items-center gap-1 py-0.5">
      <span className="h-1.5 w-1.5 rounded-full bg-ink-faint animate-blink [animation-delay:0ms]" />
      <span className="h-1.5 w-1.5 rounded-full bg-ink-faint animate-blink [animation-delay:150ms]" />
      <span className="h-1.5 w-1.5 rounded-full bg-ink-faint animate-blink [animation-delay:300ms]" />
    </span>
  );
}
