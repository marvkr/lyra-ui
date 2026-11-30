import { useState } from "react"
import { toast } from "sonner"
import { StatusIndicator } from "@/components/ui/status-indicator"
import { statusOf } from "@/lyra/status"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { TaskSteps } from "@/components/ui/ix-task-steps"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { useLyra } from "@/lyra/store"
import type { ChatTab } from "@/lyra/types"
import { BrowserPreview } from "./browser-preview"
import { Composer } from "./composer"
import { Conversation } from "./conversation"
import { DocumentIcon, MenuDotsIcon } from "./icons"
import { TopBar } from "./top-bar"

const TABS: ChatTab[] = ["Conversation", "Steps", "Browser", "Files"]

function ChatMenu({ onRename }: { onRename: () => void }) {
  const { chat, deleteChat } = useLyra()
  const copy = () => { toast.success("Copied the chat as text"); navigator.clipboard?.writeText(chat.messages.map((m) => m.parts.map((p) => (p.kind === "text" ? p.text : "")).join(" ")).join("\n\n")) }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Chat options" className="no-drag size-11 md:size-8" />}>
        <MenuDotsIcon className="size-4" />
      </DropdownMenuTrigger>
      <DropdownMenuContent side="bottom" align="end" sideOffset={6} className="w-44">
        <DropdownMenuItem onClick={onRename}>Rename</DropdownMenuItem>
        <DropdownMenuItem onClick={copy}>Copy as text</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => deleteChat(chat.id)} className="text-[var(--destructive)]">Delete chat</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** One open chat: toolbar, title, tabs and the composer. */
export function ChatPage() {
  const { chat, tab, setTab, renameChat } = useLyra()
  const [renaming, setRenaming] = useState(false)
  const [title, setTitle] = useState("")
  const run = chat.messages.flatMap((m) => m.parts).find((p) => p.kind === "steps")
  const runs = chat.messages.flatMap((m) => m.parts).filter((p) => p.kind === "steps")

  return (
    <Tabs value={tab} onValueChange={(v) => setTab(v as ChatTab)} className="flex min-h-0 flex-1 flex-col">
      <TopBar
        crumb={[]}
        title={renaming ? (
          <form className="no-drag flex gap-2" onSubmit={(e) => { e.preventDefault(); renameChat(chat.id, title.trim() || chat.title); setRenaming(false) }}>
            <Input autoFocus aria-label="Chat name" value={title} onChange={(e) => setTitle(e.target.value)} className="h-8 w-56" />
            <Button type="submit" variant="primary" size="sm">Save</Button>
          </form>
        ) : (
          <span className="flex min-w-0 items-center gap-2">
            <h1 className="truncate text-sm font-medium">{chat.title}</h1>
            <StatusIndicator {...statusOf(chat.status)} label={chat.status} />
            {run && run.kind === "steps" && <span className="hidden text-xs text-muted-foreground lg:inline">{Math.min(run.current, run.steps.length)} of {run.steps.length} steps</span>}
          </span>
        )}
        actions={<>
          <TabsList className="no-drag hidden h-[3.25rem] gap-5 self-stretch rounded-none border-0 bg-transparent p-0 [box-shadow:none] md:inline-flex">
            {TABS.map((t) => <TabsTrigger key={t} value={t} className="h-full rounded-none bg-transparent px-0 text-sm text-muted-foreground data-active:bg-transparent data-active:text-foreground data-active:[box-shadow:inset_0_-0.125rem_0_var(--foreground)]">{t}</TabsTrigger>)}
          </TabsList>
          <ChatMenu onRename={() => { setTitle(chat.title); setRenaming(true) }} />
        </>}
      />
      <div className="lyra-scroll flex min-h-0 flex-1 flex-col overflow-auto px-4 pb-10 pt-8 sm:px-8 [mask-image:linear-gradient(to_bottom,black_calc(100%-2.5rem),transparent)]">
        <div className="mx-auto w-full max-w-3xl">
          <TabsList className="mb-6 grid h-11 w-full grid-cols-4 md:hidden">
            {TABS.map((t) => <TabsTrigger key={t} value={t} className="h-9">{t}</TabsTrigger>)}
          </TabsList>
          <TabsContent value="Conversation" className="lyra-fade mt-0"><Conversation /></TabsContent>
          <TabsContent value="Steps" className="lyra-fade mt-0 flex flex-col gap-3">
            {runs.length === 0 && <p className="text-muted-foreground">No steps yet. Send Lyra a request.</p>}
            {runs.map((r, i) => r.kind === "steps" && (
              <Card key={i} className="p-4">
                <p className="mb-2 px-1 text-xs font-medium text-muted-foreground">Run {i + 1}</p>
                <TaskSteps steps={r.steps} current={r.current} label={`Run ${i + 1}`} />
              </Card>
            ))}
          </TabsContent>
          <TabsContent value="Browser" className="lyra-fade mt-0"><BrowserPreview large /></TabsContent>
          <TabsContent value="Files" className="lyra-fade mt-0">
            {chat.files.length === 0 ? <p className="text-muted-foreground">No files yet. Attach one with the paperclip below.</p> : (
              <Card className="divide-y-[0.03rem] divide-[var(--divider)]">
                {chat.files.map((f, i) => <p key={f + i} className="flex items-center gap-3 px-4 py-3 text-sm"><DocumentIcon className="size-4 text-muted-foreground" />{f}</p>)}
              </Card>
            )}
          </TabsContent>
        </div>
      </div>
      <div className="mx-auto w-full max-w-3xl px-4 pb-4 sm:px-0 sm:pb-5"><Composer /></div>
    </Tabs>
  )
}
