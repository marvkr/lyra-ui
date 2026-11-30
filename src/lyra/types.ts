/** A step Lyra runs, shown with its time once done. */
export type Step = { id: string; label: string; meta?: string }

/** One piece of a message: text, a run of steps, a train table or an approval. */
export type Part =
  | { kind: "text"; text: string }
  | { kind: "steps"; steps: Step[]; current: number }
  | { kind: "trains" }
  | { kind: "approval"; decision: "pending" | "allowed" | "denied" }

/** A message from the person or from Lyra. */
export type Message = { id: string; role: "user" | "lyra"; parts: Part[] }

/** One chat, with its status line and the files attached to it. */
export type Chat = { id: string; title: string; status: string; messages: Message[]; files: string[] }

/** The app sections in the sidebar. */
export type View = "chats" | "tasks" | "memory" | "browser" | "files" | "travel" | "terminal" | "settings"

/** The views inside one chat. */
export type ChatTab = "Conversation" | "Steps" | "Browser" | "Files"

/** A fact Lyra remembers, with where it learned it. */
export type Fact = { id: string; fact: string; source: string }

/** A train Lyra found. */
export type Train = { no: string; name: string; dep: string; arr: string; time: string; seats: number; price: number }
