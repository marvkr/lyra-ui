import { AppSidebar } from "@/components/lyra/app-sidebar"
import { ChatPage } from "@/components/lyra/chat-page"
import { MobileDrawer } from "@/components/lyra/mobile-drawer"
import { RightRail } from "@/components/lyra/right-rail"
import { MemoryView } from "@/components/lyra/views/memory-view"
import { BrowserView, FilesView, SettingsView, TerminalView, TravelView } from "@/components/lyra/views/simple-views"
import { TasksView } from "@/components/lyra/views/tasks-view"
import { useEffect } from "react"
import { Toaster } from "@/components/ui/sonner"
import { LyraProvider, useLyra } from "@/lyra/store"

function Screen() {
  const { view, collapsed, newChat, toggleCollapsed, setView } = useLyra()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.metaKey || e.ctrlKey)) return
      const k = e.key.toLowerCase()
      if (k === "k") { e.preventDefault(); setView("chats"); requestAnimationFrame(() => document.getElementById("chat-search")?.focus()) }
      if (k === "n") { e.preventDefault(); newChat() }
      if (k === "\\") { e.preventDefault(); toggleCollapsed() }
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [newChat, toggleCollapsed, setView])
  return (
    <div className="flex h-full bg-[var(--sidebar-surface)] text-foreground">
      <div aria-hidden={collapsed} inert={collapsed} className={"hidden shrink-0 overflow-hidden transition-[width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none md:flex " + (collapsed ? "w-0" : "w-[var(--layout-sidebar)]")}>
        <div className="w-[var(--layout-sidebar)] shrink-0"><AppSidebar /></div>
      </div>
      <div className="flex min-w-0 flex-1 overflow-hidden">
      <main className="flex min-w-0 flex-1 flex-col bg-background">
        <div key={view} className="lyra-fade flex min-h-0 flex-1 flex-col">
        {view === "chats" && <ChatPage />}
        {view === "tasks" && <TasksView />}
        {view === "memory" && <MemoryView />}
        {view === "browser" && <BrowserView />}
        {view === "files" && <FilesView />}
        {view === "travel" && <TravelView />}
        {view === "terminal" && <TerminalView />}
        {view === "settings" && <SettingsView />}
        </div>
      </main>
      {view === "chats" && <RightRail />}
      </div>
      <MobileDrawer />
      <Toaster position="bottom-right" />
    </div>
  )
}

export default function App() {
  return <LyraProvider><Screen /></LyraProvider>
}
