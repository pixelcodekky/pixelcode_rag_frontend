# RagBot Console

A chat frontend for the RagBot RAG API — Vite + React + TypeScript + Tailwind CSS + TanStack Query + Redux Toolkit.

## Setup

```bash
npm install
cp .env.example .env
# edit .env and set VITE_API_BASE_URL to your RagBot host
npm run dev
```

Open the printed local URL, paste your `X-Api-Key` value into the connect screen, and start asking questions.

```bash
npm run build     # production build to dist/
npm run preview   # serve the production build locally
```

## How it maps to the RagBot API

| Feature | Endpoint | Where |
|---|---|---|
| Streaming chat | `POST /api/v1/chat/ask-stream` | `src/lib/sse.ts`, `src/hooks/useChatStream.ts` |
| Non-streaming chat | `POST /api/v1/chat/ask` | `src/api/chatApi.ts` |
| List documents | `GET /api/v1/knowledgebase/documents` | `src/api/knowledgeBaseApi.ts` (`useDocuments`) |
| Ingest raw text | `POST /api/v1/knowledgebase/ingest` | `useIngestText` |
| Upload a file | `POST /api/v1/knowledgebase/upload` | `useUploadFile` |
| Delete a document | `DELETE /api/v1/knowledgebase/documents/{id}` | `useDeleteDocument` |

## Architecture decisions

**Why the API key isn't in Redux.** The key is RagBot's only auth factor (docs §2). It's held in
`src/lib/keyStore.ts`, completely outside the Redux store, so it can never end up in Redux DevTools,
a time-travel snapshot, or a future "export app state" feature. Redux only tracks a boolean
(`auth.isUnlocked`) — never the secret itself.

**Storage policy.** By default the key lives in `sessionStorage` (cleared when the tab closes). The
"remember on this device" checkbox opts into `localStorage` instead. Either way, this is still
client-side storage — an XSS vulnerability in the page would be able to read it. That's true of any
pure frontend that talks directly to a bearer-key API; the robust fix is a backend proxy that holds
the key server-side and issues short-lived session cookies instead. This console does the best it
can within "frontend only, talk directly to the documented API": no key in URLs, no key in logs, no
key in global app state, and a global 401 handler that immediately re-locks the UI and asks the user
to reconnect.

**Why streaming isn't done with `EventSource`.** `/chat/ask-stream` needs a `POST` body and a custom
`X-Api-Key` header (docs §4.2). Browser `EventSource` only supports `GET` and can't set custom
headers, so `src/lib/sse.ts` reads the response as a `ReadableStream` and parses SSE frames
(`data:`, `event: done`, `event: error`) by hand. A "Stream tokens" toggle in the composer falls back
to the non-streaming `/chat/ask` endpoint if you'd rather get one complete response.

**Caching (TanStack Query).** The document list is cached for 30s (`src/api/queryClient.ts`) and
invalidated automatically after any upload/ingest/delete mutation. Retries are disabled for
401/429/400/404/413 — none of those succeed on retry — and limited to 2 exponential-backoff attempts
for network/5xx errors. Document deletion is optimistic (removed from the UI immediately, rolled back
on failure) since it's the one action where instant feedback matters most.

**Rate limits are surfaced, not hidden.** Per docs §3, chat is capped at 20 req/min and ingestion at
5 req/min, both per IP. A `429` response is turned into a specific toast ("try again in Ns") rather
than a generic error, using the `Retry-After` response header when present.

**Redux Toolkit's job.** Conversation state (`chatSlice`): messages, session id, streaming vs.
non-streaming preference. `authSlice`: unlock flag only. `uiSlice`: toasts and sidebar visibility.
Server data (documents) intentionally is *not* duplicated into Redux — TanStack Query is the single
source of truth for anything that comes from a `GET` endpoint, so there's never a sync bug between
two caches.

## Project layout

```
src/
  api/            fetch client, TanStack Query hooks, shared types
  components/
    auth/         API key gate
    chat/         message list, bubble, composer, empty state
    knowledgebase/document upload + list (sidebar)
    layout/       app shell, sidebar
    common/       toast stack
  hooks/          useChatStream (SSE orchestration), useAutoScroll
  lib/            keyStore (auth secret), sse (SSE parser), format
  store/          Redux Toolkit store + slices
```
