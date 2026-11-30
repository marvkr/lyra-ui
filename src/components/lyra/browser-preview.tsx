import { TRAINS, rupees } from "@/lyra/data"
import { useLyra } from "@/lyra/store"
import { LockIcon } from "./icons"

/** The page Lyra's browser shows now: its address, then the trains on it. Picking a row picks it in the chat. */
export function BrowserPreview({ large = false }: { large?: boolean }) {
  const { train, pickTrain } = useLyra()
  return (
    <div>
      <p className="mb-2 flex items-center gap-1.5 text-xs text-muted-foreground"><LockIcon className="size-3" />irctc.co.in/booking/mumbai-pune</p>
      <ul className="-mx-2 flex flex-col">
        {TRAINS.map((t, i) => (
          <li key={t.no}>
            <button type="button" onClick={() => pickTrain(i)} aria-pressed={i === train}
              className={"flex w-full items-center justify-between rounded-md px-2 text-left transition-colors " + (large ? "h-10 text-sm " : "h-8 text-[0.8125rem] ") + (i === train ? "bg-primary/15 text-foreground" : "text-muted-foreground hover:bg-accent hover:text-foreground")}>
              <span>{t.name} · {t.dep}</span><span className="tabular-nums">{rupees(t.price)}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
