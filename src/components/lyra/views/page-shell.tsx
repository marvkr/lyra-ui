import type { ReactNode } from "react"
import { TopBar } from "../top-bar"

/** The frame every section page shares: toolbar, title, one line and an optional action. */
export function PageShell({ title, sub, action, children }: { title: string; sub: string; action?: ReactNode; children: ReactNode }) {
  return (
    <>
      <TopBar crumb={[]} title={<span className="text-sm font-medium">{title}</span>} />
      <div className="lyra-scroll flex min-h-0 flex-1 flex-col overflow-auto px-4 py-6 sm:px-8">
        <div className="w-full max-w-3xl">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
              <p className="mt-1 text-sm text-muted-foreground">{sub}</p>
            </div>
            {action}
          </div>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </>
  )
}
