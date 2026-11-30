import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import { useLyra } from "@/lyra/store"
import { HamburgerIcon, SidebarToggleIcon } from "./icons"

/** The window toolbar: drag area, breadcrumb and page actions. */
export function TopBar({ crumb, title, actions }: { crumb: string[]; title?: ReactNode; actions?: ReactNode }) {
  const { setDrawer, collapsed, toggleCollapsed } = useLyra()
  return (
    <div className="drag flex h-12 shrink-0 items-center gap-3 border-b-[0.03rem] border-[var(--divider)] px-4 sm:px-6 md:h-[3.25rem]">
      <Button variant="ghost" size="icon-sm" className="no-drag size-11 shrink-0 md:hidden" aria-label="Open menu" onClick={() => setDrawer(true)}><HamburgerIcon className="size-4" /></Button>
      {collapsed && <Button variant="ghost" size="icon-sm" className="no-drag ml-[4.5rem] hidden md:inline-flex" aria-label="Show sidebar" onClick={toggleCollapsed}><SidebarToggleIcon className="size-4" /></Button>}
      {title}
      {crumb.length > 0 && <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
        {crumb.map((c, i) => (
          <span key={i} className="flex min-w-0 items-center gap-1.5">
            {i > 0 && <span className="text-muted-foreground" aria-hidden="true">/</span>}
            <span className={"truncate " + (i === crumb.length - 1 ? "text-foreground" : "text-muted-foreground")}>{c}</span>
          </span>
        ))}
      </nav>}
      <div className="ml-auto flex items-center gap-1">{actions}</div>
    </div>
  )
}
