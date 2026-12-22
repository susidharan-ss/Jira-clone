import { useEffect, useRef, useState } from "react"
import { ChevronDown } from "lucide-react"

import { Button } from "@/components/ui/button"
import type { LookupItem } from "@/lib/api"

export function StatusMenu({
  statuses,
  currentId,
  busy,
  onSelect,
}: {
  statuses: LookupItem[] | null
  currentId: string | null
  busy: boolean
  onSelect: (statusId: string) => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false)
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open])

  const current = statuses?.find((s) => s.id === currentId)
  // The API rejects a transition to the current status.
  const options = statuses?.filter((s) => s.id !== currentId) ?? []
  const label = !currentId ? "No status" : (current?.name ?? (statuses ? "Unknown status" : "Status…"))

  return (
    <div ref={ref} className="relative inline-block">
      <Button
        type="button"
        size="sm"
        variant="ghost"
        aria-haspopup="true"
        aria-expanded={open}
        disabled={busy || !statuses}
        onClick={() => setOpen((o) => !o)}
        className="h-8 gap-1 rounded bg-[#F1F2F4] font-semibold hover:bg-[#DCDFE4] hover:text-[#292A2E]"
      >
        {label}
        <ChevronDown className="h-4 w-4" />
      </Button>
      {open && (
        <ul className="absolute left-0 top-full z-10 mt-1 min-w-44 rounded border border-[#DCDFE4] bg-white py-1 shadow-lg">
          {options.length === 0 && <li className="px-3 py-1.5 text-sm text-[#626F86]">No other statuses</li>}
          {options.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  onSelect(s.id)
                }}
                className="w-full px-3 py-1.5 text-left text-sm hover:bg-[#091E420F]"
              >
                {s.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
