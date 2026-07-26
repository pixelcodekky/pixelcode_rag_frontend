import { Sidebar } from "./Sidebar";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { ToastStack } from "@/components/common/ToastStack";

export function AppShell() {
  return (
    <div className="flex h-screen bg-bg overflow-hidden">
      <Sidebar />
      <main className="flex-1 min-w-0">
        <ChatWindow />
      </main>
      <ToastStack />
    </div>
  );
}
