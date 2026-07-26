import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "./types";

/**
 * Caching strategy, tied directly to docs §3 (rate limiting):
 *  - Document list is a GET with no documented rate limit, but polling it
 *    aggressively is still wasteful, so we cache for 30s and rely on
 *    mutation-driven invalidation (upload/ingest/delete) for freshness.
 *  - We never retry 401 (won't succeed without a new key) or 429
 *    (retrying faster only digs the hole deeper) or 400/404/413.
 *  - Transient network/5xx errors get a couple of exponential-backoff
 *    retries, since those are the only classes likely to self-resolve.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      retry: (failureCount, error) => {
        if (error instanceof ApiError) {
          if (["unauthorized", "rate_limited", "bad_request", "not_found", "payload_too_large"].includes(error.kind)) {
            return false;
          }
        }
        return failureCount < 2;
      },
      retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
    },
    mutations: {
      retry: false,
    },
  },
});

export const queryKeys = {
  documents: ["documents"] as const,
};
