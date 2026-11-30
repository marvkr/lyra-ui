/** Maps a chat's status to the design system's StatusIndicator state, so every status reads the same everywhere. */
export function statusOf(status: string): { status: "online" | "offline" | "busy" | "away" | "idle"; pulse: boolean } {
  if (status === "Waiting for you") return { status: "away", pulse: true }
  if (status === "Working") return { status: "online", pulse: true }
  if (status === "Seat held" || status === "Done") return { status: "online", pulse: false }
  if (status === "Stopped") return { status: "offline", pulse: false }
  return { status: "idle", pulse: false }
}
