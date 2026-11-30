import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { TaskSteps } from "@/components/ui/ix-task-steps"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { TRAINS, rupees } from "@/lyra/data"
import { useLyra } from "@/lyra/store"
import type { Part } from "@/lyra/types"
import { CheckCircleIcon, CloseCircleIcon, LockIcon, TrainIcon } from "./icons"

function TrainTable() {
  const { train, pickTrain, chat } = useLyra()
  const locked = chat.messages.some((m) => m.parts.some((p) => p.kind === "approval" && p.decision !== "pending"))
  return (
    <Card className="overflow-hidden">
      <Table>
        <TableCaption className="sr-only">Trains from Mumbai to Pune on Friday morning. Select a row to hold that train.</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Train</TableHead>
            <TableHead>Leaves</TableHead>
            <TableHead className="hidden sm:table-cell">Arrives</TableHead>
            <TableHead className="hidden lg:table-cell">Seats</TableHead>
            <TableHead className="text-right">Fare</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {TRAINS.map((t, i) => (
            <TableRow key={t.no} data-state={i === train ? "selected" : undefined} onClick={() => !locked && pickTrain(i)}
              className={(i === train ? "bg-accent " : "") + (locked ? "" : "cursor-pointer")}>
              <TableCell>
                <button type="button" disabled={locked} onClick={() => pickTrain(i)} aria-pressed={i === train} className="-my-3 flex min-h-11 w-full items-center gap-2.5 text-left disabled:cursor-default">
                  <span className={"grid size-4 place-items-center rounded-full border " + (i === train ? "border-primary bg-primary" : "border-transparent bg-[oklch(0.3_0_0)]")}>
                    {i === train && <span className="size-1.5 rounded-full bg-primary-foreground" />}
                  </span>
                  <TrainIcon className="size-4 text-muted-foreground" />
                  <span className="font-medium text-foreground">{t.name}</span>
                  <span className="hidden text-muted-foreground sm:inline">{t.no}</span>
                </button>
              </TableCell>
              <TableCell className="tabular-nums">{t.dep}</TableCell>
              <TableCell className="hidden tabular-nums sm:table-cell">{t.arr} <span className="text-muted-foreground">· {t.time}</span></TableCell>
              <TableCell className="hidden text-muted-foreground lg:table-cell">{t.seats} left</TableCell>
              <TableCell className="text-right font-medium tabular-nums">{rupees(t.price)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  )
}

function Approval({ decision }: { decision: "pending" | "allowed" | "denied" }) {
  const { train, decide } = useLyra()
  const t = TRAINS[train]
  return (
    <Card role="group" aria-label={`Hold a seat on ${t.name}`} className={"flex flex-wrap items-center gap-4 p-4 " + (decision === "pending" ? "bg-[oklch(0.22_0.03_285)]" : "")}>
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/15 text-[color:var(--primary-text)]"><LockIcon className="size-5" /></span>
      <div className="min-w-0 flex-1 basis-56">
        <p className="font-medium">Hold seat 34, window, on {t.name} for {rupees(t.price)}?</p>
        <p className="mt-0.5 text-sm text-muted-foreground">Lyra signs in to IRCTC with your saved account. You pay later.</p>
      </div>
      {decision === "pending" ? (
        <div className="flex w-full gap-2 sm:w-auto [&>*]:flex-1 sm:[&>*]:flex-none">
          <Button onClick={() => decide(false)}>Deny</Button>
          <Button variant="primary" onClick={() => decide(true)}>Allow</Button>
        </div>
      ) : (
        <p role="status" className="lyra-fade flex items-center gap-1.5 text-sm text-muted-foreground">
          {decision === "allowed" ? <CheckCircleIcon className="size-4 text-[var(--success)]" /> : <CloseCircleIcon className="size-4" />}
          {decision === "allowed" ? "Allowed" : "Denied"}
        </p>
      )}
    </Card>
  )
}

/** Renders one part of a Lyra message with the design system's components. */
export function MessagePart({ part }: { part: Part }) {
  if (part.kind === "text") return <p className="whitespace-pre-wrap text-[0.9375rem] leading-relaxed">{part.text}</p>
  if (part.kind === "trains") return <TrainTable />
  if (part.kind === "approval") return <Approval decision={part.decision} />
  return (
    <Card className="p-4">
      <p className="mb-2 px-1 text-xs font-medium text-muted-foreground">{Math.min(part.current, part.steps.length)} of {part.steps.length} steps</p>
      <TaskSteps steps={part.steps} current={part.current} label="Lyra's steps" />
    </Card>
  )
}
