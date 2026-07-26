import { useState, type FormEvent } from "react";
import { setApiKey } from "@/lib/keyStore";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { unlocked } from "@/store/slices/authSlice";

export function ApiKeyGate({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const isUnlocked = useAppSelector((s) => s.auth.isUnlocked);
  const lastAuthError = useAppSelector((s) => s.auth.lastAuthError);
  const [key, setKey] = useState("");
  const [remember, setRemember] = useState(false);
  const [reveal, setReveal] = useState(false);

  if (isUnlocked) return <>{children}</>;

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = key.trim();
    if (!trimmed) return;
    setApiKey(trimmed, remember);
    dispatch(unlocked());
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg px-4">
      <div className="w-full max-w-sm animate-rise">
        <div className="flex items-center gap-2 mb-8 justify-center">
          <span className="h-2.5 w-2.5 rounded-full bg-beacon animate-beacon" />
          <span className="font-display text-lg tracking-tight">RagBot Console</span>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-bg-surface border border-border rounded-xl p-6 space-y-4 shadow-[0_0_0_1px_rgba(255,255,255,0.02)]"
        >
          <div>
            <h1 className="font-display text-base mb-1">Connect your API key</h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              Required by every RagBot endpoint except <code className="font-mono text-ink-faint">/health</code>. Sent as{" "}
              <code className="font-mono text-ink-faint">X-Api-Key</code> on each request — never stored on our servers.
            </p>
          </div>

          <div>
            <label htmlFor="api-key" className="block text-xs font-medium text-ink-muted mb-1.5">
              API key
            </label>
            <div className="relative">
              <input
                id="api-key"
                type={reveal ? "text" : "password"}
                autoComplete="off"
                autoFocus
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="my-secret-api-key-12345"
                className="w-full bg-bg-raised border border-border rounded-lg px-3 py-2.5 pr-16 text-sm font-mono text-ink placeholder:text-ink-faint focus:border-beacon/60 transition-colors"
              />
              <button
                type="button"
                onClick={() => setReveal((r) => !r)}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-ink-muted hover:text-ink px-1.5 py-0.5"
              >
                {reveal ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-ink-muted cursor-pointer select-none">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="rounded border-border bg-bg-raised accent-beacon"
            />
            Remember on this device
          </label>

          {lastAuthError && <p className="text-xs text-bad">{lastAuthError}</p>}

          <button
            type="submit"
            disabled={!key.trim()}
            className="w-full bg-beacon hover:bg-beacon/90 disabled:bg-bg-overlay disabled:text-ink-faint disabled:cursor-not-allowed text-bg font-medium text-sm rounded-lg py-2.5 transition-colors"
          >
            Connect
          </button>

          <p className="text-[11px] text-ink-faint leading-relaxed pt-1">
            {remember
              ? "Stored in this browser's local storage until you disconnect."
              : "Stored for this tab only — cleared when you close it."}
          </p>
        </form>
      </div>
    </div>
  );
}
