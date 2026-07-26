/**
 * Deliberately NOT part of the Redux store.
 *
 * The API key is a bearer secret (RagBot's only auth factor — see docs §2).
 * Keeping it out of Redux means it never shows up in Redux DevTools,
 * time-travel snapshots, or any future "export app state" feature.
 *
 * Storage policy:
 *  - Default: sessionStorage — cleared when the tab closes.
 *  - Opt-in "remember on this device": localStorage — persists across tabs.
 * Either way this is still client-side storage, so it's only as safe as the
 * page itself (XSS = key theft). Production apps should prefer a backend
 * proxy that holds the key server-side; this console is built to talk
 * directly to the RagBot API as documented, so we do the best we can
 * client-side: no key in URLs, no key in logs, no key in global state.
 */

const SESSION_KEY = "ragbot_api_key";
const LOCAL_KEY = "ragbot_api_key_persisted";

let memoryKey: string | null = null;

export function getApiKey(): string | null {
  if (memoryKey) return memoryKey;
  const fromSession = sessionStorage.getItem(SESSION_KEY);
  if (fromSession) {
    memoryKey = fromSession;
    return fromSession;
  }
  const fromLocal = localStorage.getItem(LOCAL_KEY);
  if (fromLocal) {
    memoryKey = fromLocal;
    return fromLocal;
  }
  return null;
}

export function setApiKey(key: string, remember: boolean): void {
  memoryKey = key;
  if (remember) {
    localStorage.setItem(LOCAL_KEY, key);
    sessionStorage.removeItem(SESSION_KEY);
  } else {
    sessionStorage.setItem(SESSION_KEY, key);
    localStorage.removeItem(LOCAL_KEY);
  }
}

export function clearApiKey(): void {
  memoryKey = null;
  sessionStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(LOCAL_KEY);
}

export function hasStoredApiKey(): boolean {
  return Boolean(sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(LOCAL_KEY));
}
