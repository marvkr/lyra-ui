import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MODELS, useLyra } from "@/lyra/store"
import { ArrowUpIcon, MicIcon, PaperclipIcon } from "./icons"


/** The message box: attach, dictate, pick a model, then send with Enter. */
export function Composer() {
  const { send, busy, attach, chat, model, setModel } = useLyra()
  const [text, setText] = useState("")
  const [listening, setListening] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const submit = () => { const t = text.trim(); if (!t || busy) return; send(t); setText("") }
  const dictate = () => {
    if (listening) return
    setListening(true)
    window.setTimeout(() => { setText((t) => (t ? t + " " : "") + "What is on my calendar tomorrow?"); setListening(false) }, 1500)
  }
  return (
    <form onSubmit={(e) => { e.preventDefault(); submit() }}
      className="rounded-xl bg-card p-2 [box-shadow:var(--hairline)] focus-within:[box-shadow:0_0_0_0.0625rem_var(--ring)]">
      <label htmlFor="msg" className="sr-only">Message Lyra</label>
      <textarea id="msg" rows={2} value={text} onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); submit() } }}
        placeholder={listening ? "Listening…" : `Message Lyra in "${chat.title}"`}
        className="w-full resize-none bg-transparent px-2 py-1.5 text-[0.9375rem] outline-none placeholder:text-muted-foreground" />
      <div className="flex items-center gap-1.5">
        <input ref={file} type="file" multiple className="hidden" onChange={(e) => { Array.from(e.target.files ?? []).forEach((f) => attach(f.name)); e.target.value = "" }} />
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Attach a file" onClick={() => file.current?.click()}><PaperclipIcon className="size-4" /></Button>
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Dictate" aria-pressed={listening} onClick={dictate}
          className={listening ? "bg-primary/15 text-[color:var(--primary-text)]" : ""}><MicIcon className="size-4" /></Button>
        <Select value={model} onValueChange={(v) => v && setModel(String(v))}>
          <SelectTrigger aria-label="Model" className="h-8 w-36 text-xs"><SelectValue /></SelectTrigger>
          <SelectContent>{MODELS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
        </Select>
        <span className="ml-auto mr-1 hidden text-xs text-muted-foreground sm:inline">{busy ? "Lyra is working…" : "Enter to send"}</span>
        <Button type="submit" variant="primary" size="icon-sm" aria-label="Send" disabled={!text.trim() || busy}><ArrowUpIcon className="size-4" /></Button>
      </div>
    </form>
  )
}
