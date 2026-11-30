import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { useLyra } from "@/lyra/store"
import { PageShell } from "./page-shell"


/** Tasks Lyra tracks for you. Tick, add and remove them. */
export function TasksView() {
  const { tasks, setTasks } = useLyra()
  const [draft, setDraft] = useState("")
  const open = tasks.filter((t) => !t.done).length
  return (
    <PageShell title="Tasks" sub={`${open} open · ${tasks.length - open} done`}>
      <form className="mb-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (!draft.trim()) return; setTasks((t) => [{ id: Date.now(), title: draft.trim(), due: "No date", done: false }, ...t]); setDraft("") }}>
        <Input aria-label="New task" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Add a task" className="flex-1" />
        <Button type="submit" variant="primary" disabled={!draft.trim()}>Add</Button>
      </form>
      <Card className="divide-y-[0.03rem] divide-[var(--divider)]">
        {tasks.map((t) => (
          <div key={t.id} className="flex items-center gap-3 px-4 py-3">
            <Checkbox checked={t.done} aria-label={`Done: ${t.title}`} onCheckedChange={() => setTasks((all) => all.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))} />
            <span className={"flex-1 text-sm " + (t.done ? "text-muted-foreground line-through" : "")}>{t.title}</span>
            <Badge variant={t.done ? "secondary" : t.due.startsWith("Thu") ? "warning" : "default"}>{t.due}</Badge>
            <Button variant="ghost" size="sm" aria-label={`Remove ${t.title}`} onClick={() => setTasks((all) => all.filter((x) => x.id !== t.id))}>Remove</Button>
          </div>
        ))}
      </Card>
    </PageShell>
  )
}
