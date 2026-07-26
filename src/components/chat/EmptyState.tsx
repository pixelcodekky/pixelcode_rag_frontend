import { useChatStream } from "@/hooks/useChatStream";

const SUGGESTIONS = [
  "What documents are in my knowledge base?",
  "Summarize what you know so far.",
];

export function EmptyState() {
  const { send } = useChatStream();

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
      <div className="h-3 w-3 rounded-full bg-beacon animate-beacon mb-5" />
      <h2 className="font-display text-xl text-ink mb-2">Ask something grounded</h2>
      <p className="text-sm text-ink-muted max-w-sm mb-8 leading-relaxed">
        Every answer here is retrieved from documents you've ingested — not the open web. Upload something in the
        sidebar, then ask away.
      </p>
      <div className="flex flex-col gap-2 w-full max-w-sm">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => send(s)}
            className="text-left text-sm text-ink-muted hover:text-ink bg-bg-surface hover:bg-bg-raised border border-border rounded-lg px-4 py-2.5 transition-colors"
          >
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
