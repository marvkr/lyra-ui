import type { ReactNode } from "react"
import { StatusIndicator } from "@/components/ui/status-indicator"
import { Button } from "@/components/ui/button"
import { useLyra } from "@/lyra/store"
import { BrowserPreview } from "./browser-preview"
import { CalendarAddIcon, CheckCircleIcon } from "./icons"

function Section({ title, aside, children }: { title: string; aside?: ReactNode; children: ReactNode }) {
  return (
    <section className="border-b-[0.03rem] border-[var(--divider)] px-4 py-4 last:border-b-0">
      <header className="mb-3 flex h-6 items-center justify-between">
        <h2 className="text-xs font-medium text-muted-foreground">{title}</h2>
        {aside}
      </header>
      {children}
    </section>
  )
}

/** The inspector beside the open chat: the live browser, what comes next and the memories Lyra read. */
export function RightRail() {
  const { chat, facts, forget, addToCalendar, calendarAdded, setView } = useLyra()
  const held = chat.id === "pune" && chat.status === "Seat held"
  const isPune = chat.id === "pune"
  return (
    <aside aria-label="Context" className="lyra-scroll hidden w-80 shrink-0 flex-col overflow-auto border-l-[0.03rem] border-[var(--divider)] xl:flex">
      {isPune && (
        <Section title="Live browser" aside={<StatusIndicator status={held ? "online" : "away"} pulse={!held} label={held ? "Held" : "Paused"} />}>
          <BrowserPreview />
          <p className="mt-2.5 text-xs text-muted-foreground">{held ? "Seat held. Waiting for payment." : "Paused on the seat map until you answer."}</p>
        </Section>
      )}
      {isPune && (
        <Section title="Next">
          <Button className="w-full justify-start" disabled={!held || calendarAdded} onClick={addToCalendar}>
            {calendarAdded ? <CheckCircleIcon className="size-4 text-[var(--success)]" /> : <CalendarAddIcon className="size-4" />}
            {calendarAdded ? "Added to your calendar" : "Add the trip to your calendar"}
          </Button>
          {!held && <p className="mt-2 text-xs text-muted-foreground">Available once the seat is held.</p>}
        </Section>
      )}
      <Section title="Used from memory" aside={<Button variant="ghost" size="sm" className="-mr-2 h-6" onClick={() => setView("memory")}>See all</Button>}>
        <ul className="-my-2 flex flex-col">
          {facts.slice(0, 3).map((m) => (
            <li key={m.id} className="flex items-center justify-between gap-2 py-2">
              <span className="min-w-0">
                <span className="block text-sm">{m.fact}</span>
                <span className="block text-xs text-muted-foreground">{m.source}</span>
              </span>
              <Button variant="ghost" size="sm" aria-label={`Forget: ${m.fact}`} onClick={() => forget(m.id)}>Forget</Button>
            </li>
          ))}
          {facts.length === 0 && <li className="py-2 text-sm text-muted-foreground">Lyra remembers nothing yet.</li>}
        </ul>
      </Section>
    </aside>
  )
}
