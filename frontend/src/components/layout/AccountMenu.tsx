import { useEffect, useRef, useState } from "react"
import { ChevronRight, Contrast, Gauge, LogOut, Settings, UserRound, UsersRound } from "lucide-react"

import { Avatar } from "@/components/layout/Avatar"
import type { Me } from "@/lib/api"
import type { ThemeChoice } from "@/lib/theme"

interface Props {
  me: Me | null
  theme: ThemeChoice
  onTheme: (t: ThemeChoice) => void
  onSettings: () => void
  onLogout: () => void
  onClose: () => void
  notify: (message: string) => void
}

const THEMES: { id: ThemeChoice; label: string }[] = [
  { id: "light", label: "Light" },
  { id: "dark", label: "Dark" },
  { id: "system", label: "Match browser" },
]

const row =
  "relative flex h-10 w-full items-center gap-3 px-4 text-left text-sm text-[#292A2E] before:absolute before:inset-y-0 before:left-0 before:w-[3px] before:bg-transparent hover:bg-[#E9F2FF] hover:before:bg-[#1868DB] focus:bg-[#E9F2FF] focus:outline-none focus:before:bg-[#1868DB]"
const icon = "h-4 w-4 shrink-0 text-[#44546F]"

/** Mini page mock-up. Drawn in fixed colours and kept out of the dark-mode filter via tf-keep. */
function ThemeThumb({ kind }: { kind: ThemeChoice }) {
  const page = (dark: boolean) => (
    <div className={`h-full w-full p-1 ${dark ? "bg-[#1D2125]" : "bg-white"}`}>
      <div className={`mb-1 flex h-[3px] items-center justify-end ${dark ? "bg-[#2C333A]" : "bg-[#DCDFE4]"}`}>
        <span className="h-[3px] w-2 bg-[#1868DB]" />
      </div>
      <div className={`mb-[3px] ml-3 h-[3px] w-4 rounded-sm ${dark ? "bg-[#8C9BAB]" : "bg-[#8590A2]"}`} />
      {[0, 1, 2].map((i) => (
        <div key={i} className={`mb-[3px] ml-3 h-[2px] w-8 rounded-sm ${dark ? "bg-[#454F59]" : "bg-[#DCDFE4]"}`} />
      ))}
    </div>
  )
  return (
    <span
      aria-hidden="true"
      className="tf-keep relative block h-[46px] w-16 shrink-0 overflow-hidden rounded-sm border border-[#DCDFE4]"
    >
      {kind === "system" ? (
        <>
          <span className="absolute inset-0">{page(false)}</span>
          <span className="absolute inset-y-0 left-0 w-1/2 overflow-hidden">
            <span className="block h-full w-16">{page(true)}</span>
          </span>
        </>
      ) : (
        page(kind === "dark")
      )}
    </span>
  )
}

export function AccountMenu({ me, theme, onTheme, onSettings, onLogout, onClose, notify }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const themeRow = useRef<HTMLButtonElement>(null)
  const flyRef = useRef<HTMLDivElement>(null)
  const [flyOpen, setFlyOpen] = useState(false)
  const [focusFly, setFocusFly] = useState(0)
  const skipFocusOpen = useRef(false)
  const name = me?.full_name || me?.username || "?"

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
  }, [])

  useEffect(() => {
    if (focusFly === 0) return
    const radios = Array.from(flyRef.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])
    ;(radios.find((r) => r.getAttribute("aria-checked") === "true") ?? radios[0])?.focus()
  }, [focusFly])

  const closeFly = () => {
    setFlyOpen(false)
    skipFocusOpen.current = true
    themeRow.current?.focus()
    skipFocusOpen.current = false
  }

  const move = (items: HTMLElement[], key: string) => {
    const i = items.indexOf(document.activeElement as HTMLElement)
    let next = i
    if (key === "ArrowDown") next = (i + 1) % items.length
    else if (key === "ArrowUp") next = (i - 1 + items.length) % items.length
    else if (key === "Home") next = 0
    else if (key === "End") next = items.length - 1
    items[next]?.focus()
  }

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight" && document.activeElement === themeRow.current) {
      e.preventDefault()
      setFlyOpen(true)
      setFocusFly((n) => n + 1)
      return
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return
    e.preventDefault()
    setFlyOpen(false)
    move(Array.from(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []), e.key)
  }

  const onFlyKeyDown = (e: React.KeyboardEvent) => {
    e.stopPropagation()
    if (e.key === "ArrowLeft" || e.key === "Escape") {
      e.preventDefault()
      e.nativeEvent.stopPropagation()
      closeFly()
    } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) {
      e.preventDefault()
      move(Array.from(flyRef.current?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? []), e.key)
    }
  }

  const soon = (label: string) => () => {
    onClose()
    notify(`${label} is coming soon.`)
  }

  return (
    <div
      ref={ref}
      role="menu"
      aria-label="Account"
      onKeyDown={onKeyDown}
      className="absolute right-0 top-10 z-30 w-[340px] max-w-[calc(100vw-1rem)] rounded-lg border border-[#DCDFE4] bg-white p-2 shadow-xl"
    >
      <div className="mb-2 flex items-center gap-4 rounded-lg bg-[#F7F8F9] p-4">
        <Avatar name={name} size={64} />
        <div className="min-w-0">
          <p className="truncate text-base font-bold text-[#292A2E]">{name}</p>
          <p className="truncate text-sm text-[#626F86]">{me?.email}</p>
        </div>
      </div>
      <button role="menuitem" type="button" className={row} onClick={onSettings}>
        <UserRound className={icon} /> Profile
      </button>
      <button role="menuitem" type="button" className={row} onClick={onSettings}>
        <Settings className={icon} /> Account settings
      </button>
      <div
        className="relative"
        onMouseEnter={() => setFlyOpen(true)}
        onMouseLeave={() => setFlyOpen(false)}
      >
        <button
          ref={themeRow}
          role="menuitem"
          type="button"
          aria-haspopup="menu"
          aria-expanded={flyOpen}
          className={`${row} justify-between ${flyOpen ? "bg-[#E9F2FF] text-[#1868DB] before:bg-[#1868DB]" : ""}`}
          onClick={() => setFlyOpen(true)}
          onFocus={() => !skipFocusOpen.current && setFlyOpen(true)}
        >
          <span className="flex items-center gap-3">
            <Contrast className={`${icon} ${flyOpen ? "text-[#1868DB]" : ""}`} /> Theme
          </span>
          <ChevronRight className={`${icon} ${flyOpen ? "text-[#1868DB]" : ""}`} />
        </button>
        {flyOpen && (
          <div className="absolute right-full top-[-8px] z-40 pr-2">
            <div
              ref={flyRef}
              role="menu"
              aria-label="Theme"
              onKeyDown={onFlyKeyDown}
              className="w-[245px] rounded-lg border border-[#DCDFE4] bg-white py-1 shadow-xl"
            >
              {THEMES.map(({ id, label }) => {
                const selected = theme === id
                return (
                  <button
                    key={id}
                    role="menuitemradio"
                    aria-checked={selected}
                    type="button"
                    onClick={() => onTheme(id)}
                    className={`flex h-16 w-full items-center gap-3 px-5 text-left text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1868DB] ${
                      selected ? "bg-[#E9F2FF] text-[#1868DB]" : "text-[#292A2E] hover:bg-[#091E420F]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                        selected ? "border-[#1868DB]" : "border-[#8590A2]"
                      }`}
                    >
                      {selected && <span className="h-2 w-2 rounded-full bg-[#1868DB]" />}
                    </span>
                    <ThemeThumb kind={id} />
                    {label}
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
      <button role="menuitem" type="button" className={row} onClick={soon("Usage")}>
        <Gauge className={icon} /> Usage
      </button>
      <div role="separator" className="my-2 border-t border-[#DCDFE4]" />
      <button role="menuitem" type="button" className={row} onClick={soon("Switch account")}>
        <UsersRound className={icon} /> Switch account
      </button>
      <button
        role="menuitem"
        type="button"
        className={row}
        onClick={() => {
          onClose()
          onLogout()
        }}
      >
        <LogOut className={icon} /> Log out
      </button>
    </div>
  )
}
