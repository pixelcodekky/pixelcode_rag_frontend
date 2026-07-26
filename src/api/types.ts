// Types mirror RagBot API Documentation v1.0

export interface AskRequest {
  question: string;
  sessionId?: string;
}

export interface AskResponse {
  sessionId: string;
  answer: string;
}

export interface IngestRequest {
  content: string;
  sourceName: string;
}

export interface IngestResponse {
  documentId: string | null;
  chunksAdded: number;
  chunksDuplicated: number;
}

export interface DocumentSummary {
  id: string;
  fileName: string;
  contentType: string;
  fileSizeBytes: number;
  chunkCount: number;
  ingestedAt: string;
}

/** Discriminated error shape produced by the ApiClient for every failure mode. */
export type ApiErrorKind =
  | "unauthorized" // 401 - missing/invalid X-Api-Key
  | "rate_limited" // 429
  | "bad_request" // 400
  | "not_found" // 404
  | "payload_too_large" // 413
  | "server_error" // 500
  | "network" // fetch failed / offline
  | "aborted"; // request cancelled by caller

export class ApiError extends Error {
  kind: ApiErrorKind;
  status?: number;
  retryAfterSeconds?: number;

  constructor(kind: ApiErrorKind, message: string, status?: number, retryAfterSeconds?: number) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}
