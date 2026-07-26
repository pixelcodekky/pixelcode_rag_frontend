import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { conversationReset } from "@/store/slices/chatSlice";
import { shortSessionId } from "@/lib/format";
import { MessageList } from "./MessageList";
import { ChatInput } from "./ChatInput";

export function ChatWindow() {
  const sessionId = useAppSelector((s) => s.chat.sessionId);
  const hasMessages = useAppSelector((s) => s.chat.messages.length > 0);
  const dispatch = useAppDispatch();

  return (
    <div className="flex flex-col h-full min-w-0">
      <header className="flex items-center justify-between border-b border-border px-4 md:px-8 py-3.5 shrink-0">
        <div className="flex items-center gap-2">
          <h1 className="font-display text-sm text-ink">Chat</h1>
          <span className="text-ink-faint text-xs font-mono bg-bg-surface border border-border rounded-full px-2 py-0.5">
            {shortSessionId(sessionId)}
          </span>
        </div>
        <button
          onClick={() => dispatch(conversationReset())}
          disabled={!hasMessages}
          className="text-xs text-ink-muted hover:text-ink disabled:text-ink-faint disabled:cursor-not-allowed transition-colors"
        >
          New conversation
        </button>
      </header>

      <MessageList />
      <ChatInput />
    </div>
  );
}
