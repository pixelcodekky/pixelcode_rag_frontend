import { useDocuments, useDeleteDocument } from "@/api/knowledgeBaseApi";
import { formatBytes, formatRelativeTime } from "@/lib/format";
import { useAppDispatch } from "@/store/hooks";
import { toastShown } from "@/store/slices/uiSlice";

export function DocumentList() {
  const { data: documents, isLoading, isError, error, refetch } = useDocuments();
  const deleteDoc = useDeleteDocument();
  const dispatch = useAppDispatch();

  if (isLoading) {
    return (
      <div className="space-y-2">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-12 rounded-lg bg-bg-raised animate-pulse" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="text-xs text-ink-muted">
        <p className="mb-2">
          {error instanceof Error ? error.message : "Couldn't load documents."}
        </p>
        <button onClick={() => refetch()} className="text-beacon hover:underline">
          Retry
        </button>
      </div>
    );
  }

  if (!documents || documents.length === 0) {
    return <p className="text-xs text-ink-faint">Nothing ingested yet.</p>;
  }

  return (
    <ul className="space-y-1.5">
      {documents.map((doc) => (
        <li
          key={doc.id}
          className="group flex items-start justify-between gap-2 rounded-lg border border-border bg-bg-surface px-2.5 py-2"
        >
          <div className="min-w-0">
            <p className="text-xs text-ink truncate" title={doc.fileName}>
              {doc.fileName}
            </p>
            <p className="text-[10px] text-ink-faint mt-0.5">
              {doc.chunkCount} chunks · {formatBytes(doc.fileSizeBytes)} · {formatRelativeTime(doc.ingestedAt)}
            </p>
          </div>
          <button
            onClick={() =>
              deleteDoc.mutate(doc.id, {
                onError: (err) => dispatch(toastShown(err instanceof Error ? err.message : "Delete failed.", "error")),
              })
            }
            disabled={deleteDoc.isPending}
            className="shrink-0 opacity-0 group-hover:opacity-100 text-ink-faint hover:text-bad text-[11px] transition-opacity disabled:opacity-50"
            aria-label={`Delete ${doc.fileName}`}
          >
            Remove
          </button>
        </li>
      ))}
    </ul>
  );
}
