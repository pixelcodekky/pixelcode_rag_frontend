import { ApiError } from "./types";

const BASE_URL = import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ?? "";

/**
 * The API key lives outside Redux/React state on purpose: it's read fresh on
 * every request from a small in-memory+sessionStorage-backed holder so that
 * no reducer, devtool, or serialized store snapshot ever carries the secret.
 * See src/lib/keyStore.ts for the storage policy.
 */
import { getApiKey } from "@/lib/keyStore";
import { store } from "@/store/store";
import { locked } from "@/store/slices/authSlice";

interface RequestOptions {
  method?: "GET" | "POST" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
  isMultipart?: boolean;
}

function mapStatusToError(status: number, message: string, retryAfterHeader: string | null): ApiError {
  switch (status) {
    case 401:
      return new ApiError("unauthorized", message || "Missing or invalid API key.", status);
    case 400:
      return new ApiError("bad_request", message || "Invalid request.", status);
    case 404:
      return new ApiError("not_found", message || "Not found.", status);
    case 413:
      return new ApiError("payload_too_large", message || "File exceeds the maximum allowed size.", status);
    case 429: {
      const retry = retryAfterHeader ? Number(retryAfterHeader) : undefined;
      return new ApiError("rate_limited", message || "Rate limit exceeded. Please slow down.", status, retry);
    }
    default:
      if (status >= 500) {
        return new ApiError("server_error", message || "Unexpected server error.", status);
      }
      return new ApiError("server_error", message || `Request failed with status ${status}.`, status);
  }
}

async function readErrorMessage(res: Response): Promise<string> {
  try {
    const data = await res.clone().json();
    if (typeof data?.message === "string") return data.message;
    if (typeof data?.title === "string") return data.title;
  } catch {
    /* body wasn't JSON, fall through */
  }
  try {
    const text = await res.text();
    if (text) return text;
  } catch {
    /* ignore */
  }
  return "";
}

/**
 * Thin wrapper around fetch that:
 *  - Prefixes VITE_API_BASE_URL
 *  - Attaches X-Api-Key (never logged, never put in the URL)
 *  - Normalizes every failure into an ApiError the UI can branch on
 */
export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new ApiError("unauthorized", "No API key configured.");
  }

  const headers: Record<string, string> = { "X-Api-Key": apiKey };
  let body: BodyInit | undefined;

  if (options.body !== undefined && !options.isMultipart) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  } else if (options.isMultipart) {
    body = options.body as FormData;
    // Do NOT set Content-Type for multipart — the browser sets the boundary.
  }

  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method: options.method ?? "GET",
      headers,
      body,
      signal: options.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new ApiError("aborted", "Request cancelled.");
    }
    throw new ApiError("network", "Could not reach the RagBot API. Check your connection or the API base URL.");
  }

  if (!res.ok) {
    const message = await readErrorMessage(res);
    const apiError = mapStatusToError(res.status, message, res.headers.get("Retry-After"));
    if (apiError.kind === "unauthorized") {
      store.dispatch(locked("Your API key was rejected. Please reconnect."));
    }
    throw apiError;
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

export { BASE_URL };
