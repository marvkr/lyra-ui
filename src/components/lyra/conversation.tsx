import { useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { useLyra } from "@/lyra/store"
import { MessagePart } from "./message-parts"
import { StarsIcon } from "./icons"

const STARTERS = ["Find a cheap flight to Delhi next weekend", "Explain this Rust borrow error", "Remind me to call Mum on Sunday"]

/** The open chat's messages. A new chat shows starter requests. */
export function Conversation() {
  const { chat, send } = useLyra()
  const end = useRef<HTMLDivElement>(null)
  const seen = useRef({ id: chat.id, count: chat.messages.length })
  useEffect(() => {
    const grew = seen.current.id === chat.id && chat.messages.length > seen.current.count
    seen.current = { id: chat.id, count: chat.messages.length }
    if (grew) end.current?.scrollIntoView({ block: "end", behavior: "smooth" })
  }, [chat.id, chat.messages])

  if (chat.messages.length === 0) {
    return (
      <div className="flex flex-col items-center gap-5 pt-16 text-center">
        <span className="grid size-12 place-items-center rounded-xl bg-primary text-primary-foreground [box-shadow:var(--shadow-primary)]"><StarsIcon className="size-6" /></span>
        <p className="text-xl font-semibold">What should Lyra do?</p>
        <div className="flex flex-wrap justify-center gap-2">
          {STARTERS.map((s) => <Button key={s} onClick={() => send(s)}>{s}</Button>)}
        </div>
      </div>
    )
  }
  return (
    <div className="flex flex-col gap-6" aria-live="polite">
      {chat.messages.map((m) => m.role === "user" ? (
        <p key={m.id} className="lyra-in max-w-[90%] self-end rounded-xl bg-secondary px-4 py-3 text-[0.9375rem] [box-shadow:var(--shadow-s)] sm:max-w-[80%]">
          {m.parts.map((p) => (p.kind === "text" ? p.text : null))}
        </p>
      ) : (
        <section key={m.id} aria-label="Lyra's answer" className="lyra-in flex flex-col gap-3">
          <p className="flex items-center gap-2 text-sm font-medium"><span className="grid size-6 place-items-center rounded-md bg-primary/15 text-[color:var(--primary-text)]"><StarsIcon className="size-3.5" /></span>Lyra</p>
          {m.parts.map((p, i) => <div key={i} className="lyra-in">{<MessagePart part={p} />}</div>)}
        </section>
      ))}
      <div ref={end} />
    </div>
  )
}
