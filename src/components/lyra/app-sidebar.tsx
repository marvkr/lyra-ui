import { useState, type ReactNode } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Kbd } from "@/components/ui/kbd"
import { Progress } from "@/components/ui/progress"
import { Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel, SidebarHeader, SidebarItem } from "@/components/ui/sidebar"
import { StatusIndicator } from "@/components/ui/status-indicator"
import { statusOf } from "@/lyra/status"
import { useLyra } from "@/lyra/store"
import type { View } from "@/lyra/types"
import {
  ChatIcon, ChecklistIcon, CodeIcon, CpuIcon, FolderIcon, GlobeIcon, MemoryIcon,
  PlusIcon, SearchIcon, SettingsIcon, SidebarToggleIcon, StarsIcon, TrainIcon,
} from "./icons"

type NavItem = { view: View; label: string; icon: ReactNode; count?: number }

/** Lyra's navigation, built on the design system's Sidebar. */
export function AppSidebar({ inSheet = false }: { inSheet?: boolean }) {
  const { view, setView, chats, chat, openChat, newChat, facts, busy, toggleCollapsed, model, workspace, setWorkspace, tasks } = useLyra()
  const [query, setQuery] = useState("")
  const recent = chats.filter((c) => c.title.toLowerCase().includes(query.toLowerCase()))

  const workspaceNav: NavItem[] = [
    { view: "chats", label: "Chats", icon: <ChatIcon />, count: chats.length },
    { view: "tasks", label: "Tasks", icon: <ChecklistIcon />, count: tasks.filter((t) => !t.done).length },
    { view: "memory", label: "Memory", icon: <MemoryIcon />, count: facts.length },
    { view: "browser", label: "Browser", icon: <GlobeIcon /> },
    { view: "files", label: "Files", icon: <FolderIcon /> },
  ]
  const tools: NavItem[] = [
    { view: "travel", label: "Travel", icon: <TrainIcon /> },
    { view: "terminal", label: "Terminal", icon: <CodeIcon /> },
    { view: "settings", label: "Settings", icon: <SettingsIcon /> },
  ]
  const item = (n: NavItem) => (
    <SidebarItem key={n.view} active={view === n.view} icon={n.icon} onClick={() => setView(n.view)} aria-current={view === n.view ? "page" : undefined}>
      <span className="flex items-center justify-between gap-2">
        {n.label}
        {n.count !== undefined && <span className="text-xs tabular-nums text-muted-foreground">{n.count}</span>}
      </span>
    </SidebarItem>
  )

  return (
    <Sidebar aria-label="Lyra" className={(inSheet ? "w-full" : "w-[var(--layout-sidebar)]") + " border-r-[0.03rem] border-[var(--divider)] bg-transparent [box-shadow:none]"}>
      <div className={"flex h-[3.25rem] shrink-0 items-center justify-end gap-0.5 px-2 " + (inSheet ? "mt-0" : "drag")}>
        <span className="no-drag flex items-center gap-0.5">
          <Button variant="ghost" size="icon-sm" aria-label="Go to chat search" onClick={() => document.getElementById("chat-search")?.focus()}><SearchIcon className="size-4" /></Button>
          <Button variant="ghost" size="icon-sm" aria-label="New chat" onClick={() => newChat()}><PlusIcon className="size-4" /></Button>
          {!inSheet && <Button variant="ghost" size="icon-sm" aria-label="Hide sidebar" onClick={toggleCollapsed}><SidebarToggleIcon className="size-4" /></Button>}
        </span>
      </div>
      <SidebarHeader className="border-b-0 px-2 pb-2 pt-1">
        <DropdownMenu>
          <DropdownMenuTrigger render={<button type="button" aria-label={`Workspace: ${workspace}`} className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left transition-colors hover:bg-accent" />}>
            <span className="grid size-7 place-items-center rounded-md bg-primary text-primary-foreground"><StarsIcon className="size-4" /></span>
            <span className="leading-tight">
              <span className="block text-sm font-semibold">Lyra</span>
              <span className="block text-xs text-muted-foreground">{workspace}</span>
            </span>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="bottom" align="start" sideOffset={6} className="w-52">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Workspaces</DropdownMenuLabel>
              {["Personal", "VYRON", "NOVA OS"].map((w) => (
                <DropdownMenuItem key={w} onClick={() => setWorkspace(w)}>{w}{w === workspace && <span className="ml-auto text-xs text-muted-foreground">Current</span>}</DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setView("settings")}>Settings</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarHeader>

      <SidebarContent className="flex flex-col gap-1">
        <SidebarGroup>{workspaceNav.map(item)}</SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Recent</SidebarGroupLabel>
          <label className="mb-1 flex h-8 items-center gap-2 rounded-md border border-border bg-input px-2 text-sm [box-shadow:var(--shadow-inset)] focus-within:border-ring">
            <SearchIcon className="size-3.5 text-muted-foreground" />
            <input id="chat-search" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search chats" placeholder="Search"
              className="h-full w-full bg-transparent outline-none placeholder:text-muted-foreground" />
            <Kbd>⌘K</Kbd>
          </label>
          {recent.map((c) => (
            <SidebarItem key={c.id} active={view === "chats" && c.id === chat.id} onClick={() => openChat(c.id)}
              icon={<StatusIndicator {...statusOf(busy && c.id === chat.id ? "Working" : c.status)} aria-hidden="true" />}>
              {c.title}<span className="sr-only">, {c.status}</span>
            </SidebarItem>
          ))}
          {recent.length === 0 && <p className="px-2 py-1.5 text-xs text-muted-foreground">No chat matches "{query}".</p>}
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>Tools</SidebarGroupLabel>
          {tools.map(item)}
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="px-2">
        <button type="button" onClick={() => setView("settings")} className="w-full rounded-lg bg-popover p-3 text-left [box-shadow:var(--shadow-s)] transition-[box-shadow] hover:[box-shadow:var(--shadow-m)]">
          <span className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-medium"><CpuIcon className="size-4 text-muted-foreground" />{model}</span>
            <Badge variant="success">Local</Badge>
          </span>
          <Progress value={62} className="mt-3" aria-label="Context used" />
          <span className="mt-2 block text-xs text-muted-foreground">5.1k of 8k context</span>
        </button>
      </SidebarFooter>
    </Sidebar>
  )
}
