import React, { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react"
import { toast } from "sonner"
import { SEED_CHATS, SEED_FACTS, TRAINS, rupees } from "./data"
import type { Chat, ChatTab, Fact, Message, Part, View } from "./types"

let counter = 0
const uid = (p: string) => `${p}-${Date.now()}-${counter++}`

/** Everything the screens read and change. */
type Lyra = {
  view: View; setView: (v: View) => void
  tab: ChatTab; setTab: (t: ChatTab) => void
  chats: Chat[]; chat: Chat; openChat: (id: string) => void
  newChat: (first?: string) => void; deleteChat: (id: string) => void; renameChat: (id: string, title: string) => void
  send: (text: string, chatId?: string) => void; busy: boolean
  attach: (name: string) => void
  train: number; pickTrain: (i: number) => void
  decide: (allowed: boolean) => void
  addToCalendar: () => void; calendarAdded: boolean
  facts: Fact[]; forget: (id: string) => void; remember: (fact: string) => void
  collapsed: boolean; toggleCollapsed: () => void
  drawer: boolean; setDrawer: (open: boolean) => void
  model: string; setModel: (m: string) => void
  workspace: string; setWorkspace: (w: string) => void
  tasks: Task[]; setTasks: React.Dispatch<React.SetStateAction<Task[]>>
  settings: Settings; setSetting: (k: keyof Settings, v: boolean) => void
  terminal: string[]; setTerminal: React.Dispatch<React.SetStateAction<string[]>>
}

/** A task Lyra tracks. */
export type Task = { id: number; title: string; due: string; done: boolean }
/** The switches in Settings. */
export type Settings = { approve: boolean; local: boolean; browser: boolean }

/** The models the composer, the sidebar card and Settings share. */
export const MODELS = ["llama3.1:8b", "qwen2.5:14b", "mistral:7b"]

const Ctx = createContext<Lyra | null>(null)

/** Read Lyra's state from any screen. */
export function useLyra() {
  const v = useContext(Ctx)
  if (!v) throw new Error("useLyra needs LyraProvider")
  return v
}

/** Picks a short plan for a request, so the simulated run looks like the real agent. */
function planFor(text: string) {
  const t = text.toLowerCase()
  if (/(remind|calendar|meeting|schedule)/.test(t)) return ["Read your calendar", "Found a free slot", "Drafted the event"]
  if (/(code|bug|rust|python|error|log)/.test(t)) return ["Read the project files", "Ran the tests", "Found the likely cause"]
  if (/(search|find|look up|price)/.test(t)) return ["Opened the browser", "Searched three sites", "Compared the results"]
  return ["Understood the request", "Checked memory", "Wrote the answer"]
}

/** Holds Lyra's state and runs a simulated agent for new messages. */
export function LyraProvider({ children }: { children: ReactNode }) {
  const [view, setView] = useState<View>("chats")
  const [tab, setTab] = useState<ChatTab>("Conversation")
  const [chats, setChats] = useState<Chat[]>(SEED_CHATS)
  const [activeId, setActiveId] = useState("pune")
  const [busy, setBusy] = useState(false)
  const [train, setTrain] = useState(0)
  const [calendarAdded, setCalendarAdded] = useState(false)
  const [facts, setFacts] = useState<Fact[]>(SEED_FACTS)
  const [collapsed, setCollapsed] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const timers = useRef<number[]>([])
  const [model, setModel] = useState(MODELS[0])
  const [workspace, setWorkspace] = useState("Personal")
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, title: "Pay for the Deccan Queen seat", due: "Thu 23:59", done: false },
    { id: 2, title: "Fix the stack mapping in NOVA OS", due: "This week", done: false },
    { id: 3, title: "Update VYRON to the latest Electron", due: "Next week", done: false },
    { id: 4, title: "Buy groceries", due: "Sat", done: true },
  ])
  const [settings, setSettings] = useState<Settings>({ approve: true, local: true, browser: true })
  const [terminal, setTerminal] = useState(["PS C:\\Users\\ayush\\lyra> python -m lyra --status", "Lyra 0.4.2 · model llama3.1:8b · tools: browser, files, calendar"])

  const chat = chats.find((c) => c.id === activeId) ?? chats[0]

  const patchChat = useCallback((id: string, fn: (c: Chat) => Chat) => {
    setChats((list) => list.map((c) => (c.id === id ? fn(c) : c)))
  }, [])

  const patchLastLyra = useCallback((id: string, fn: (parts: Part[]) => Part[]) => {
    patchChat(id, (c) => {
      const i = c.messages.findLastIndex((m) => m.role === "lyra")
      if (i < 0) return c
      const messages = c.messages.slice()
      messages[i] = { ...messages[i], parts: fn(messages[i].parts) }
      return { ...c, messages }
    })
  }, [patchChat])

  const say = useCallback((id: string, text: string) => {
    patchChat(id, (c) => ({ ...c, messages: [...c.messages, { id: uid("m"), role: "lyra", parts: [{ kind: "text", text }] }] }))
  }, [patchChat])

  const openChat = (id: string) => { setActiveId(id); setView("chats"); setTab("Conversation"); setDrawer(false) }

  const newChat = (first?: string) => {
    const c: Chat = { id: uid("c"), title: "New chat", status: "Ready", messages: [], files: [] }
    setChats((list) => [c, ...list]); openChat(c.id)
    if (first) send(first, c.id)
  }


  const deleteChat = (id: string) => {
    const removed = chats.find((c) => c.id === id)
    const at = chats.findIndex((c) => c.id === id)
    if (removed) toast(`Deleted "${removed.title}"`, { action: { label: "Undo", onClick: () => setChats((list) => [...list.slice(0, at), removed, ...list.slice(at)]) } })
    setChats((list) => {
      const rest = list.filter((c) => c.id !== id)
      if (id === activeId && rest[0]) setActiveId(rest[0].id)
      return rest.length ? rest : [{ id: uid("c"), title: "New chat", status: "Ready", messages: [], files: [] }]
    })
  }

  const renameChat = (id: string, title: string) => patchChat(id, (c) => ({ ...c, title }))

  const send = (text: string, chatId?: string) => {
    const id = chatId ?? chat.id
    const labels = planFor(text)
    const user: Message = { id: uid("m"), role: "user", parts: [{ kind: "text", text }] }
    const reply: Message = { id: uid("m"), role: "lyra", parts: [{ kind: "steps", current: 0, steps: labels.map((l, i) => ({ id: `s${i}`, label: l })) }] }
    patchChat(id, (c) => ({
      ...c,
      title: c.messages.length ? c.title : text.slice(0, 40),
      status: "Working",
      messages: [...c.messages, user, reply],
    }))
    setBusy(true)
    labels.forEach((_, i) => {
      timers.current.push(window.setTimeout(() => {
        patchLastLyra(id, (parts) => parts.map((p) => p.kind === "steps"
          ? { ...p, current: i + 1, steps: p.steps.map((s, j) => (j === i ? { ...s, meta: `${(0.6 + i * 0.4).toFixed(1)} s` } : s)) }
          : p))
      }, 700 * (i + 1)))
    })
    timers.current.push(window.setTimeout(() => {
      patchLastLyra(id, (parts) => [...parts, { kind: "text", text: `Done. This sample does not call a model, so here is a placeholder answer to: "${text}". In Lyra, your Python agent sends the steps and the answer here.` }])
      patchChat(id, (c) => ({ ...c, status: "Done" }))
      setBusy(false)
    }, 700 * (labels.length + 1)))
  }

  const attach = (name: string) => { patchChat(chat.id, (c) => ({ ...c, files: [...c.files, name] })); toast.success(`Attached ${name}`) }

  const decide = (allowed: boolean) => {
    const t = TRAINS[train]
    patchLastLyra("pune", (parts) => parts.map((p) => {
      if (p.kind === "approval") return { ...p, decision: allowed ? "allowed" : "denied" }
      if (p.kind === "steps" && allowed) return { ...p, current: 4, steps: p.steps.map((s) => (s.id === "hold" ? { ...s, label: `Held seat 34 on ${t.name}`, meta: "3 s" } : s)) }
      return p
    }))
    patchChat("pune", (c) => ({ ...c, status: allowed ? "Seat held" : "Stopped" }))
    say("pune", allowed
      ? `Seat 34, window, is held on ${t.name} (${t.no}), leaving ${t.dep}. Pay ${rupees(t.price)} on IRCTC before Thursday 23:59 or the hold ends.`
      : "Nothing was booked. Tell me another time or budget and I will search again.")
  }

  const addToCalendar = () => {
    if (calendarAdded) return
    setCalendarAdded(true)
    const t = TRAINS[train]
    toast.success("Added to your calendar")
    say("pune", `Added "${t.name} to Pune" to your Google calendar, Friday ${t.dep} to ${t.arr}, with a reminder Thursday at 21:00.`)
  }

  const value: Lyra = {
    view, setView: (v) => { setView(v); setDrawer(false) },
    tab, setTab, chats, chat, openChat, newChat, deleteChat, renameChat,
    send, busy, attach,
    train, pickTrain: setTrain, decide, addToCalendar, calendarAdded,
    facts,
    forget: (id) => {
      const at = facts.findIndex((x) => x.id === id)
      const gone = facts[at]
      setFacts((f) => f.filter((x) => x.id !== id))
      if (gone) toast(`Lyra forgot "${gone.fact}"`, { action: { label: "Undo", onClick: () => setFacts((f) => [...f.slice(0, at), gone, ...f.slice(at)]) } })
    },
    remember: (fact) => { setFacts((f) => [{ id: uid("f"), fact, source: "Added by you, today" }, ...f]); toast.success("Lyra will remember that") },
    model, setModel: (m) => { setModel(m); toast(`Lyra now uses ${m}`) },
    workspace, setWorkspace: (w) => { setWorkspace(w); toast(`Switched to ${w}`) },
    tasks, setTasks, settings, setSetting: (k, v) => setSettings((x) => ({ ...x, [k]: v })),
    terminal, setTerminal,
    collapsed, toggleCollapsed: () => setCollapsed((c) => !c),
    drawer, setDrawer,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
