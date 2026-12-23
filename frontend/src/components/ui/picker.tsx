import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react"
import { Check } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface PickerOption {
  value: string
  label: string
  icon?: ReactNode
}

// Keeps focus inside the picker on click, also in browsers that do not focus buttons.
const keepFocus = (e: MouseEvent) => e.preventDefault()

/** A single-choice dropdown used in place of a native select. */
export function Picker({
  label,
  value,
  options,
  onChange,
  text,
  icon,
  side = "bottom",
  disabled,
  className,
}: {
  label: string
  value: string
  options: PickerOption[]
  onChange: (value: string) => void
  /** Trigger text; defaults to the selected option's label. */
  text?: string
  /** Trigger icon; defaults to the selected option's icon. */
  icon?: ReactNode
  side?: "top" | "bottom"
  disabled?: boolean
  className?: string
}) {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const selected = options.find((o) => o.value === value)
  const shown = text ?? selected?.label ?? ""

  useEffect(() => {
    if (!open) return
    const list = listRef.current
    const target =
      list?.querySelector<HTMLElement>('[aria-selected="true"]') ??
      list?.querySelector<HTMLElement>('[role="option"]')
    // Focus must be inside the picker for blur and Escape to close it.
    ;(target ?? triggerRef.current)?.focus()
  }, [open])

  function close() {
    setOpen(false)
    triggerRef.current?.focus()
  }

  function onKeyDown(e: KeyboardEvent) {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault()
        setOpen(true)
      }
      return
    }
    if (e.key === "Escape") {
      // Close only the menu, not the dialog around it.
      e.preventDefault()
      e.stopPropagation()
      close()
      return
    }
    const items = Array.from(listRef.current?.querySelectorAll<HTMLElement>('[role="option"]') ?? [])
    const index = items.indexOf(document.activeElement as HTMLElement)
    const next = {
      ArrowDown: (index + 1) % items.length,
      ArrowUp: (index <= 0 ? items.length : index) - 1,
      Home: 0,
      End: items.length - 1,
    }[e.key]
    if (next === undefined) return
    e.preventDefault()
    items[next]?.focus()
  }

  return (
    <div
      className="relative min-w-0"
      onKeyDown={onKeyDown}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false)
      }}
    >
      <Button
        ref={triggerRef}
        type="button"
        variant="ghost"
        aria-label={shown ? `${label}: ${shown}` : label}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onMouseDown={keepFocus}
        onClick={() => (open ? close() : setOpen(true))}
        className={cn("max-w-full", className)}
      >
        {icon ?? selected?.icon}
        <span className="truncate">{shown || label}</span>
      </Button>
      {open && (
        <ul
          ref={listRef}
          role="listbox"
          aria-label={label}
          className={cn(
            "absolute left-0 z-20 max-h-[min(240px,40vh)] w-max min-w-[180px] max-w-[320px] overflow-y-auto rounded-[6px] border border-[#DDDEE1] bg-white py-[4px] shadow-lg",
            side === "top" ? "bottom-full mb-[4px]" : "top-full mt-[4px]",
          )}
        >
          {options.length === 0 && <li className="px-[12px] py-[6px] text-[14px] text-[#6B6E76]">No options</li>}
          {options.map((o) => (
            <li key={o.value} role="presentation">
              <button
                type="button"
                role="option"
                aria-selected={o.value === value}
                tabIndex={-1}
                onMouseDown={keepFocus}
                onClick={() => {
                  close()
                  onChange(o.value)
                }}
                className="flex w-full items-center gap-[8px] px-[12px] py-[6px] text-left text-[14px] leading-[20px] text-[#292A2E] hover:bg-[#091E420F] focus:bg-[#091E420F] focus:outline-none"
              >
                {o.icon}
                <span className="min-w-0 flex-1 truncate">{o.label}</span>
                <Check className={cn("h-[14px] w-[14px] shrink-0 text-[#1868DB]", o.value !== value && "invisible")} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
