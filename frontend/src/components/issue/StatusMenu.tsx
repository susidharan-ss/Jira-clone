import { useState } from "react"
import { ChevronDown } from "lucide-react"

import type { IssueStatus } from "@/lib/api"

const COLOURS: Record<IssueStatus["category"], string> = {
  to_do: "bg-[#DCDFE4] text-[#172B4D]",
  in_progress: "bg-[#CFE1FD] text-[#09326C]",
  done: "bg-[#BAF3DB] text-[#164B35]",
}

interface Props {
  statuses: IssueStatus[]
  currentId: string | null
  busy: boolean
  onSelect: (statusId: string) => void
}

export function StatusMenu({ statuses, currentId, busy, onSelect }: Props) {
  const [open, setOpen] = useState(false)
  const current = statuses.find((s) => s.id === currentId)
  const targets = statuses.filter((s) => s.id !== currentId)

  return (
    <div
      className="relative inline-block"
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
    >
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        disabled={busy}
        onClick={() => setOpen((o) => !o)}
        className={`flex h-8 items-center gap-1 rounded px-3 text-sm font-semibold disabled:opacity-60 ${
          current ? COLOURS[current.category] : COLOURS.to_do
        }`}
      >
        {current?.name ?? "No status"}
        <ChevronDown className="h-4 w-4" />
      </button>
      {open && (
        <ul className="absolute left-0 top-9 z-10 min-w-44 rounded border border-[#DCDFE4] bg-white py-1 shadow-lg">
          {targets.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                className="w-full px-3 py-1.5 text-left hover:bg-[#091E420F]"
                onClick={() => {
                  setOpen(false)
                  onSelect(s.id)
                }}
              >
                <span className={`rounded px-1.5 py-0.5 text-xs font-semibold ${COLOURS[s.category]}`}>{s.name}</span>
              </button>
            </li>
          ))}
          {targets.length === 0 && <li className="px-3 py-1.5 text-sm text-[#626F86]">No other statuses.</li>}
        </ul>
      )}
    </div>
  )
}
