import { useEffect } from "react";
import { hasStoredApiKey } from "@/lib/keyStore";
import { useAppDispatch } from "@/store/hooks";
import { unlocked } from "@/store/slices/authSlice";
import { ApiKeyGate } from "@/components/auth/ApiKeyGate";
import { AppShell } from "@/components/layout/AppShell";

export default function App() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    // A key persisted from a previous "remember on this device" session
    // unlocks the UI immediately; the first real API call will still
    // 401 → re-lock if that key has since been revoked (see client.ts).
    if (hasStoredApiKey()) dispatch(unlocked());
  }, [dispatch]);

  return (
    <ApiKeyGate>
      <AppShell />
    </ApiKeyGate>
  );
}
