import { useEffect, useRef } from "react"
import { LogOut, Monitor, Moon, Settings, Sun, UserRound } from "lucide-react"

import { Avatar } from "@/components/layout/Avatar"
import type { Me } from "@/lib/api"
import type { ThemeChoice } from "@/lib/theme"

interface Props {
  me: Me | null
  theme: ThemeChoice
  onTheme: (t: ThemeChoice) => void
  onSettings: () => void
  onLogout: () => void
}

const THEMES: { id: ThemeChoice; label: string; icon: typeof Sun }[] = [
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
  { id: "system", label: "System", icon: Monitor },
]

const row =
  "flex h-10 w-full items-center gap-3 px-4 text-left text-sm text-[#292A2E] hover:bg-[#091E420F] focus:bg-[#091E420F] focus:outline-none"

export function AccountMenu({ me, theme, onTheme, onSettings, onLogout }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const name = me?.full_name || me?.username || "?"

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
  }, [])

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return
    e.preventDefault()
    const items = Array.from(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])
    const i = items.indexOf(document.activeElement as HTMLElement)
    const next = e.key === "ArrowDown" ? (i + 1) % items.length : (i - 1 + items.length) % items.length
    items[next]?.focus()
  }

  return (
    <div
      ref={ref}
      role="menu"
      aria-label="Account"
      onKeyDown={onKeyDown}
      className="absolute right-0 top-10 z-30 w-[320px] max-w-[calc(100vw-1rem)] rounded border border-[#DCDFE4] bg-white py-2 shadow-lg"
    >
      <p className="px-4 pb-2 text-xs font-semibold uppercase text-[#626F86]">Account</p>
      <div className="flex items-center gap-3 px-4 pb-3">
        <Avatar name={name} size={40} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#292A2E]">{name}</p>
          <p className="truncate text-xs text-[#626F86]">{me?.email}</p>
        </div>
      </div>
      <button role="menuitem" type="button" className={row} onClick={onSettings}>
        <UserRound className="h-4 w-4 text-[#44546F]" /> Profile
      </button>
      <button role="menuitem" type="button" className={row} onClick={onSettings}>
        <Settings className="h-4 w-4 text-[#44546F]" /> Settings
      </button>
      <div className="my-2 border-t border-[#DCDFE4]" />
      <p className="px-4 pb-1 text-xs font-semibold uppercase text-[#626F86]">Theme</p>
      <div role="group" aria-label="Theme" className="flex gap-1 px-4 pb-2">
        {THEMES.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="menuitemradio"
            aria-checked={theme === id}
            type="button"
            onClick={() => onTheme(id)}
            className={`flex h-8 flex-1 items-center justify-center gap-1.5 rounded border text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB] ${
              theme === id
                ? "border-[#1868DB] bg-[#E9F2FF] font-semibold text-[#1868DB]"
                : "border-[#DCDFE4] text-[#292A2E] hover:bg-[#091E420F]"
            }`}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>
      <div className="my-2 border-t border-[#DCDFE4]" />
      <button role="menuitem" type="button" className={row} onClick={onLogout}>
        <LogOut className="h-4 w-4 text-[#44546F]" /> Log out
      </button>
    </div>
  )
}
