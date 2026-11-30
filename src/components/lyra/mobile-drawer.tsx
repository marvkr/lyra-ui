import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet"
import { useLyra } from "@/lyra/store"
import { AppSidebar } from "./app-sidebar"

/** On a narrow window, the sidebar opens in the design system's Sheet. */
export function MobileDrawer() {
  const { drawer, setDrawer } = useLyra()
  return (
    <Sheet open={drawer} onOpenChange={setDrawer}>
      <SheetContent side="left" className="w-72 p-0">
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <AppSidebar inSheet />
      </SheetContent>
    </Sheet>
  )
}
