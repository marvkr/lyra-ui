import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TRAINS, rupees } from "@/lyra/data"
import { MODELS, useLyra, type Settings } from "@/lyra/store"
import { BrowserPreview } from "../browser-preview"
import { CloseCircleIcon, DocumentIcon, TrainIcon } from "../icons"
import { PageShell } from "./page-shell"

/** The pages Lyra's browser has open. */
export function BrowserView() {
  const [tabs, setTabs] = useState(["irctc.co.in/booking", "docs.rs/x86_64", "github.com/vyron"])
  const [active, setActive] = useState(tabs[0])
  const close = (t: string) => { const rest = tabs.filter((x) => x !== t); setTabs(rest); if (active === t) setActive(rest[0] ?? "") }
  return (
    <PageShell title="Browser" sub={`${tabs.length} tabs open · Lyra asks before it signs in or pays`}>
      {tabs.length > 0 && (
        <Tabs value={active} onValueChange={(v) => setActive(String(v))}>
          <TabsList className="mb-4 h-auto flex-wrap justify-start">
            {tabs.map((t) => <TabsTrigger key={t} value={t}>{t}</TabsTrigger>)}
          </TabsList>
        </Tabs>
      )}
      {active === "irctc.co.in/booking" ? <BrowserPreview large /> : tabs.length ? (
        <Card className="flex items-center justify-between p-5"><span className="text-sm text-muted-foreground">{active} is open in Lyra's browser.</span>
          <Button size="sm" onClick={() => close(active)}><CloseCircleIcon className="size-4" />Close tab</Button></Card>
      ) : <p className="text-muted-foreground">No tabs open.</p>}
      {active === "irctc.co.in/booking" && <Button size="sm" className="mt-3" onClick={() => close(active)}><CloseCircleIcon className="size-4" />Close tab</Button>}
    </PageShell>
  )
}

/** Files from every chat. */
export function FilesView() {
  const { chats, openChat } = useLyra()
  const files = chats.flatMap((c) => c.files.map((f) => ({ f, c })))
  return (
    <PageShell title="Files" sub={`${files.length} files across ${chats.length} chats`}>
      <Card className="divide-y-[0.03rem] divide-[var(--divider)]">
        {files.map(({ f, c }, i) => (
          <button key={f + i} type="button" onClick={() => openChat(c.id)} className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm hover:bg-accent/40">
            <DocumentIcon className="size-4 text-muted-foreground" /><span className="flex-1">{f}</span><span className="text-xs text-muted-foreground">{c.title}</span>
          </button>
        ))}
        {files.length === 0 && <p className="px-4 py-6 text-sm text-muted-foreground">No files yet.</p>}
      </Card>
    </PageShell>
  )
}

/** Trips Lyra planned or booked. */
export function TravelView() {
  const { train, chats, openChat, newChat } = useLyra()
  const pune = chats.find((c) => c.id === "pune")
  const t = TRAINS[train]
  return (
    <PageShell title="Travel" sub="Trips Lyra planned or booked">
      <div className="grid gap-3 sm:grid-cols-2">
        <Card interactive onClick={() => openChat("pune")} className="p-5">
          <div className="flex items-center justify-between"><TrainIcon className="size-5 text-muted-foreground" /><Badge variant={pune?.status === "Seat held" ? "success" : "warning"}>{pune?.status ?? "Planned"}</Badge></div>
          <p className="mt-4 font-medium">Mumbai to Pune</p>
          <p className="text-sm text-muted-foreground">Friday · {t.name} {t.dep} · {rupees(t.price)}</p>
        </Card>
        <Card interactive onClick={() => newChat("Find a train from Pune to Mumbai on Sunday evening under ₹1,500")} className="p-5">
          <div className="flex items-center justify-between"><TrainIcon className="size-5 text-muted-foreground" /><Badge variant="secondary">Not booked</Badge></div>
          <p className="mt-4 font-medium">Pune to Mumbai</p>
          <p className="text-sm text-muted-foreground">Sunday · ask Lyra to find a train</p>
        </Card>
      </div>
    </PageShell>
  )
}

/** A terminal Lyra runs commands in. This sample answers a few commands itself. */
export function TerminalView() {
  const { terminal: lines, setTerminal: setLines, tasks, facts } = useLyra()
  const [cmd, setCmd] = useState("")
  const answer = (c: string) => c === "help" ? "Commands: help, status, clear" : c === "status" ? `Agent idle · ${tasks.filter((t) => !t.done).length} tasks open · ${facts.length} facts in memory` : `'${c}' runs in your real terminal in Lyra.`
  return (
    <PageShell title="Terminal" sub="Commands Lyra runs, and ones you type">
      <form onSubmit={(e) => { e.preventDefault(); const c = cmd.trim(); if (!c) return; setLines((l) => c === "clear" ? [] : [...l, `PS C:\\Users\\ayush\\lyra> ${c}`, answer(c)]); setCmd("") }}
        className="rounded-lg bg-[oklch(0.13_0_0)] p-4 font-mono text-[0.8125rem]">
        {lines.map((l, i) => <p key={i} className={l.startsWith("PS ") ? "text-foreground" : "text-muted-foreground"}>{l}</p>)}
        <label className="mt-1 flex gap-2"><span className="text-[color:var(--primary-text)]">PS&gt;</span>
          <input aria-label="Command" value={cmd} onChange={(e) => setCmd(e.target.value)} placeholder="type help" className="flex-1 bg-transparent outline-none placeholder:text-muted-foreground" />
        </label>
      </form>
    </PageShell>
  )
}

/** Settings for the model, approvals and privacy. */
export function SettingsView() {
  const { model, setModel, settings: toggles, setSetting } = useLyra()
  const rows: { key: keyof Settings; label: string; hint: string }[] = [
    { key: "approve", label: "Ask before paying, booking or sending", hint: "Lyra stops and shows an Allow card." },
    { key: "local", label: "Keep chats on this PC", hint: "Nothing leaves your machine." },
    { key: "browser", label: "Let Lyra use the browser", hint: "It opens pages in its own window." },
  ]
  return (
    <PageShell title="Settings" sub="Model, approvals and privacy">
      <Card className="divide-y-[0.03rem] divide-[var(--divider)]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <span><span className="block text-sm font-medium">Model</span><span className="block text-xs text-muted-foreground">Served by Ollama on this PC</span></span>
          <Select value={model} onValueChange={(v) => v && setModel(String(v))}>
            <SelectTrigger aria-label="Model" className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>{MODELS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        {rows.map((r) => (
          <label key={r.key} className="flex cursor-pointer items-center justify-between gap-3 px-5 py-4">
            <span><span className="block text-sm font-medium">{r.label}</span><span className="block text-xs text-muted-foreground">{r.hint}</span></span>
            <Switch checked={toggles[r.key]} aria-label={r.label} onCheckedChange={(v) => setSetting(r.key, v)} />
          </label>
        ))}
      </Card>
    </PageShell>
  )
}
