import { useRef, useState, type KeyboardEvent } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { useChatStream } from "@/hooks/useChatStream";
import { streamingPreferenceSet } from "@/store/slices/chatSlice";

export function ChatInput() {
  const [value, setValue] = useState("");
  const isAwaitingResponse = useAppSelector((s) => s.chat.isAwaitingResponse);
  const useStreaming = useAppSelector((s) => s.chat.useStreaming);
  const dispatch = useAppDispatch();
  const { send, stop } = useChatStream();
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  function handleSend() {
    if (!value.trim() || isAwaitingResponse) return;
    send(value);
    setValue("");
    requestAnimationFrame(() => {
      if (textareaRef.current) textareaRef.current.style.height = "auto";
    });
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function autoGrow(el: HTMLTextAreaElement) {
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }

  return (
    <div className="border-t border-border bg-bg px-4 md:px-8 py-4">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-end gap-2 bg-bg-surface border border-border rounded-2xl px-3 py-2 focus-within:border-beacon/50 transition-colors">
          <textarea
            ref={textareaRef}
            rows={1}
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              autoGrow(e.target);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question grounded in your documents…"
            className="flex-1 resize-none bg-transparent text-sm text-ink placeholder:text-ink-faint outline-none py-1.5 max-h-40"
          />
          {isAwaitingResponse ? (
            <button
              onClick={stop}
              className="shrink-0 flex items-center gap-1.5 text-xs font-medium text-ink-muted hover:text-ink bg-bg-raised hover:bg-bg-overlay rounded-lg px-3 py-2 transition-colors"
            >
              <span className="h-2 w-2 bg-current rounded-[2px]" />
              Stop
            </button>
          ) : (
            <button
              onClick={handleSend}
              disabled={!value.trim()}
              className="shrink-0 bg-beacon hover:bg-beacon/90 disabled:bg-bg-overlay disabled:text-ink-faint disabled:cursor-not-allowed text-bg text-sm font-medium rounded-lg px-4 py-2 transition-colors"
            >
              Ask
            </button>
          )}
        </div>

        <div className="flex items-center justify-between mt-2 px-1">
          <span className="text-[11px] text-ink-faint">Enter to send · Shift+Enter for a new line</span>
          <label className="flex items-center gap-1.5 text-[11px] text-ink-faint cursor-pointer select-none">
            <input
              type="checkbox"
              checked={useStreaming}
              onChange={(e) => dispatch(streamingPreferenceSet(e.target.checked))}
              className="rounded border-border bg-bg-raised accent-beacon h-3 w-3"
            />
            Stream tokens
          </label>
        </div>
      </div>
    </div>
  );
}
