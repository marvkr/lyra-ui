import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { useLyra } from "@/lyra/store"
import { PageShell } from "./page-shell"

/** Everything Lyra remembers. Search it, add a fact or forget one. */
export function MemoryView() {
  const { facts, forget, remember } = useLyra()
  const [q, setQ] = useState("")
  const [draft, setDraft] = useState("")
  const shown = facts.filter((f) => f.fact.toLowerCase().includes(q.toLowerCase()))
  return (
    <PageShell title="Memory" sub={`${facts.length} facts · Lyra reads these before it answers`}>
      <div className="mb-4 grid gap-2 sm:grid-cols-2">
        <Input aria-label="Search memory" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search memory" />
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (draft.trim()) { remember(draft.trim()); setDraft("") } }}>
          <Input aria-label="New fact" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Teach Lyra a fact" className="flex-1" />
          <Button type="submit" variant="primary" disabled={!draft.trim()}>Remember</Button>
        </form>
      </div>
      <Card className="divide-y-[0.03rem] divide-[var(--divider)]">
        {shown.map((f) => (
          <div key={f.id} className="flex items-center gap-3 px-4 py-3">
            <span className="flex-1"><span className="block text-sm">{f.fact}</span><span className="block text-xs text-muted-foreground">{f.source}</span></span>
            <Button variant="ghost" size="sm" aria-label={`Forget: ${f.fact}`} onClick={() => forget(f.id)}>Forget</Button>
          </div>
        ))}
        {shown.length === 0 && <p className="px-4 py-6 text-sm text-muted-foreground">{facts.length ? `Nothing matches "${q}".` : "Lyra remembers nothing yet."}</p>}
      </Card>
    </PageShell>
  )
}
