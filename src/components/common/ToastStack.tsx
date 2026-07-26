import { useEffect } from "react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { toastDismissed } from "@/store/slices/uiSlice";

const TONE_STYLES: Record<string, string> = {
  info: "border-border text-ink",
  success: "border-good/40 text-good",
  error: "border-bad/40 text-bad",
  warning: "border-beacon/40 text-beacon",
};

export function ToastStack() {
  const toasts = useAppSelector((s) => s.ui.toasts);
  const dispatch = useAppDispatch();

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-72">
      {toasts.map((t) => (
        <ToastItem key={t.id} id={t.id} message={t.message} tone={t.tone} onDismiss={() => dispatch(toastDismissed(t.id))} />
      ))}
    </div>
  );
}

function ToastItem({
  message,
  tone,
  onDismiss,
}: {
  id: string;
  message: string;
  tone: string;
  onDismiss: () => void;
}) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 5000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div
      className={`animate-rise bg-bg-raised border rounded-lg px-3.5 py-2.5 text-xs shadow-lg flex items-start justify-between gap-2 ${TONE_STYLES[tone]}`}
      role="status"
    >
      <span className="leading-relaxed">{message}</span>
      <button onClick={onDismiss} className="text-ink-faint hover:text-ink shrink-0">
        ✕
      </button>
    </div>
  );
}
