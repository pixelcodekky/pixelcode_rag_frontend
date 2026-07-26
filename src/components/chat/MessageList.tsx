import { useAppSelector } from "@/store/hooks";
import { useAutoScroll } from "@/hooks/useAutoScroll";
import { MessageBubble } from "./MessageBubble";
import { EmptyState } from "./EmptyState";

export function MessageList() {
  const messages = useAppSelector((s) => s.chat.messages);
  const scrollRef = useAutoScroll<HTMLDivElement>([messages.length, messages[messages.length - 1]?.content]);

  if (messages.length === 0) {
    return <EmptyState />;
  }

  return (
    <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 md:px-8 py-6 space-y-5">
      <div className="max-w-3xl mx-auto space-y-5">
        {messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}
      </div>
    </div>
  );
}
