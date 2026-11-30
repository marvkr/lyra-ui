import type { Chat, Fact, Train } from "./types"

/** Trains Lyra found for the seeded chat. */
export const TRAINS: Train[] = [
  { no: "12123", name: "Deccan Queen", dep: "07:10", arr: "10:25", time: "3 h 15 min", seats: 42, price: 1215 },
  { no: "12127", name: "Intercity Express", dep: "06:40", arr: "09:57", time: "3 h 17 min", seats: 18, price: 1105 },
  { no: "11007", name: "Deccan Express", dep: "07:00", arr: "11:05", time: "4 h 05 min", seats: 96, price: 845 },
]

/** Format a fare in rupees. */
export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`

/** Chats the app starts with. */
export const SEED_CHATS: Chat[] = [
  {
    id: "pune",
    title: "Book train to Pune",
    status: "Waiting for you",
    files: ["irctc-search.png"],
    messages: [
      { id: "m1", role: "user", parts: [{ kind: "text", text: "Find me a train to Pune on Friday morning, under ₹1,500, and hold a seat." }] },
      {
        id: "m2",
        role: "lyra",
        parts: [
          {
            kind: "steps",
            current: 3,
            steps: [
              { id: "open", label: "Opened irctc.co.in in the browser", meta: "4 s" },
              { id: "search", label: "Searched Mumbai to Pune, Friday 6:00 to 11:00", meta: "7 s" },
              { id: "filter", label: "Kept 3 trains under ₹1,500", meta: "1 s" },
              { id: "hold", label: "Hold a seat" },
            ],
          },
          { kind: "text", text: "Three trains fit. Deccan Queen is the fastest, and it still has window seats in chair car. Pick another row to hold that train instead." },
          { kind: "approval", decision: "pending" },
          { kind: "trains" },
        ],
      },
    ],
  },
  {
    id: "qemu",
    title: "Summarise QEMU logs",
    status: "Done",
    files: ["qemu-boot.log"],
    messages: [
      { id: "q1", role: "user", parts: [{ kind: "text", text: "Why does NOVA OS hang after the page table switch?" }] },
      { id: "q2", role: "lyra", parts: [{ kind: "text", text: "The log stops right after CR3 is loaded. The new tables do not map the kernel stack, so the next push faults and the double fault handler has no stack either. Map the stack before you switch." }] },
    ],
  },
  {
    id: "groceries",
    title: "Weekly grocery list",
    status: "Done",
    files: [],
    messages: [
      { id: "g1", role: "user", parts: [{ kind: "text", text: "Make this week's grocery list from my meal plan." }] },
      { id: "g2", role: "lyra", parts: [{ kind: "text", text: "Rice 2 kg, toor dal 1 kg, onions, tomatoes, paneer 400 g, spinach, curd, eggs 12, bread, bananas. I left out ghee: you bought it last week." }] },
    ],
  },
]

/** Facts Lyra starts with. */
export const SEED_FACTS: Fact[] = [
  { id: "f1", fact: "Home station is Mumbai", source: "From a chat, 2 Oct" },
  { id: "f2", fact: "Prefers window seats", source: "From a chat, 14 Sep" },
  { id: "f3", fact: "Personal calendar is Google", source: "From Settings" },
  { id: "f4", fact: "Builds NOVA OS in Rust", source: "From a chat, 20 Nov" },
  { id: "f5", fact: "Works on Windows with PowerShell", source: "From Settings" },
]
