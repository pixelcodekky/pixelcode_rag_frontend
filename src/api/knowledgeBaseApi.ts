import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "./client";
import { queryKeys } from "./queryClient";
import type { DocumentSummary, IngestRequest, IngestResponse } from "./types";

/** GET /api/v1/knowledgebase/documents — docs §5.3 */
export function useDocuments() {
  return useQuery({
    queryKey: queryKeys.documents,
    queryFn: () => apiRequest<DocumentSummary[]>("/api/v1/knowledgebase/documents"),
  });
}

/** POST /api/v1/knowledgebase/ingest — docs §5.1 (raw text ingestion) */
export function useIngestText() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: IngestRequest) => apiRequest<IngestResponse>("/api/v1/knowledgebase/ingest", { method: "POST", body }),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.documents }),
  });
}

/** POST /api/v1/knowledgebase/upload — docs §5.2 (file upload, multipart) */
export function useUploadFile() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => {
      const form = new FormData();
      form.append("file", file);
      return apiRequest<IngestResponse>("/api/v1/knowledgebase/upload", {
        method: "POST",
        body: form,
        isMultipart: true,
      });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.documents }),
  });
}

/** DELETE /api/v1/knowledgebase/documents/{id} — docs §5.4 */
export function useDeleteDocument() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiRequest<void>(`/api/v1/knowledgebase/documents/${id}`, { method: "DELETE" }),
    // Optimistic removal so the sidebar feels instant; rolled back on error.
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: queryKeys.documents });
      const previous = qc.getQueryData<DocumentSummary[]>(queryKeys.documents);
      qc.setQueryData<DocumentSummary[]>(queryKeys.documents, (old) => old?.filter((d) => d.id !== id));
      return { previous };
    },
    onError: (_err, _id, context) => {
      if (context?.previous) qc.setQueryData(queryKeys.documents, context.previous);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.documents }),
  });
}
