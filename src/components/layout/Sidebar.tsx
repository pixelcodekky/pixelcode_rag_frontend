import { clearApiKey } from "@/lib/keyStore";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { locked } from "@/store/slices/authSlice";
import { conversationReset } from "@/store/slices/chatSlice";
import { sidebarToggled } from "@/store/slices/uiSlice";
import { DocumentUpload } from "@/components/knowledgebase/DocumentUpload";
import { DocumentList } from "@/components/knowledgebase/DocumentList";

export function Sidebar() {
  const isOpen = useAppSelector((s) => s.ui.isSidebarOpen);
  const dispatch = useAppDispatch();

  function disconnect() {
    clearApiKey();
    dispatch(conversationReset());
    dispatch(locked(null));
  }

  if (!isOpen) {
    return (
      <button
        onClick={() => dispatch(sidebarToggled())}
        className="hidden md:flex items-center justify-center w-10 border-r border-border text-ink-faint hover:text-ink hover:bg-bg-surface transition-colors"
        aria-label="Open knowledge base panel"
      >
        <PanelIcon />
      </button>
    );
  }

  return (
    <aside className="w-72 shrink-0 border-r border-border bg-bg-surface flex flex-col h-full">
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-border">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-beacon animate-beacon" />
          <span className="font-display text-sm">RagBot</span>
        </div>
        <button
          onClick={() => dispatch(sidebarToggled())}
          className="text-ink-faint hover:text-ink transition-colors hidden md:block"
          aria-label="Collapse knowledge base panel"
        >
          <PanelIcon />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-5">
        <section>
          <h2 className="text-[11px] font-medium text-ink-muted uppercase tracking-wide mb-2">Add to knowledge base</h2>
          <DocumentUpload />
        </section>

        <section>
          <h2 className="text-[11px] font-medium text-ink-muted uppercase tracking-wide mb-2">Ingested documents</h2>
          <DocumentList />
        </section>
      </div>

      <div className="border-t border-border px-4 py-3">
        <button
          onClick={disconnect}
          className="w-full text-left text-xs text-ink-muted hover:text-bad transition-colors"
        >
          Disconnect API key
        </button>
      </div>
    </aside>
  );
}

function PanelIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <rect x="1.5" y="2.5" width="13" height="11" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
      <line x1="6" y1="2.5" x2="6" y2="13.5" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}
