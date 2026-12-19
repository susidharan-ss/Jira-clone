import { useEffect, useRef, useState } from "react"
import {
  AlertTriangle,
  Bell,
  CircleHelp,
  Grid3x3,
  LayoutDashboard,
  PanelLeft,
  Plus,
  Search,
  Settings,
} from "lucide-react"

import { Avatar } from "@/components/layout/Avatar"
import { getIssues, type IssueListItem, type Me } from "@/lib/api"

interface Props {
  me: Me | null
  onToggleSidebar: () => void
  onCreate: () => void
  onLogout: () => void
  onOpenIssue: (issue: IssueListItem) => void
  notify: (message: string) => void
}

function useOutsideClose(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) close()
    }
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close()
    document.addEventListener("mousedown", onDown)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("mousedown", onDown)
      document.removeEventListener("keydown", onKey)
    }
  }, [open, close])
  return ref
}

const iconBtn =
  "flex h-8 w-8 items-center justify-center rounded text-[#44546F] hover:bg-[#091E420F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB]"

export function TopBar({ me, onToggleSidebar, onCreate, onLogout, onOpenIssue, notify }: Props) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<IssueListItem[] | null>(null)
  const [searchError, setSearchError] = useState<string | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const searchRef = useOutsideClose(searchOpen, () => setSearchOpen(false))
  const menuRef = useOutsideClose(menuOpen, () => setMenuOpen(false))
  const name = me?.full_name || me?.username || "?"

  useEffect(() => {
    const q = query.trim()
    if (!q) {
      setResults(null)
      setSearchError(null)
      return
    }
    let stale = false
    const t = setTimeout(() => {
      getIssues("recommended", q)
        .then((r) => !stale && (setResults(r), setSearchError(null)))
        .catch((e: Error) => !stale && setSearchError(e.message))
    }, 250)
    return () => {
      stale = true
      clearTimeout(t)
    }
  }, [query])

  return (
    <header className="flex h-12 shrink-0 items-center gap-2 border-b border-[#DCDFE4] bg-white px-3">
      <button type="button" aria-label="Toggle sidebar" className={iconBtn} onClick={onToggleSidebar}>
        <PanelLeft className="h-5 w-5" />
      </button>
      <button
        type="button"
        aria-label="Switch apps"
        className={iconBtn}
        onClick={() => notify("App switcher: TaskFlow is the only app installed.")}
      >
        <Grid3x3 className="h-5 w-5" />
      </button>
      <a href="/home" className="flex items-center gap-2 rounded px-1 py-1 hover:bg-[#091E420F]">
        <span className="flex h-6 w-6 items-center justify-center rounded bg-[#1868DB] text-white">
          <LayoutDashboard className="h-4 w-4" />
        </span>
        <span className="text-[15px] font-semibold text-[#292A2E]">TaskFlow</span>
      </a>

      <div className="relative mx-auto flex w-full max-w-[880px] items-center gap-2 px-2" ref={searchRef}>
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#44546F]" />
          <input
            type="search"
            aria-label="Search issues"
            placeholder="Search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSearchOpen(true)
            }}
            onFocus={() => setSearchOpen(true)}
            className="h-8 w-full rounded border border-[#8590A2] bg-white pl-8 pr-2 text-sm text-[#292A2E] placeholder:text-[#44546F] focus:outline-none focus:ring-2 focus:ring-[#1868DB]"
          />
          {searchOpen && query.trim() && (
            <div className="absolute left-0 right-0 top-9 z-30 max-h-80 overflow-y-auto rounded border border-[#DCDFE4] bg-white py-1 shadow-lg">
              {searchError ? (
                <p role="alert" className="px-3 py-2 text-sm text-[#AE2E24]">{searchError}</p>
              ) : results === null ? (
                <p className="px-3 py-2 text-sm text-[#44546F]">Searching…</p>
              ) : results.length === 0 ? (
                <p className="px-3 py-2 text-sm text-[#44546F]">No issues match “{query.trim()}”.</p>
              ) : (
                results.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false)
                      onOpenIssue(r)
                    }}
                    className="flex w-full flex-col px-3 py-1.5 text-left hover:bg-[#091E420F]"
                  >
                    <span className="text-sm text-[#292A2E]">{r.summary}</span>
                    <span className="text-xs text-[#626F86]">{r.issue_key} • {r.project_name}</span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onCreate}
          className="flex h-8 shrink-0 items-center gap-1 rounded bg-[#1868DB] px-3 text-sm font-semibold text-white hover:bg-[#1558BC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB] focus-visible:ring-offset-2"
        >
          <Plus className="h-4 w-4" /> Create
        </button>
      </div>

      <div className="ml-auto flex items-center gap-1">
        <button
          type="button"
          onClick={() => notify("User limits are not tracked in TaskFlow yet.")}
          className="hidden h-8 items-center gap-1.5 rounded border border-[#E2790A] px-3 text-sm font-medium text-[#292A2E] hover:bg-[#FFF7E6] lg:flex"
        >
          <AlertTriangle className="h-4 w-4 text-[#E2790A]" /> Limited users left
        </button>
        <button
          type="button"
          aria-label="Notifications"
          className={iconBtn}
          onClick={() => notify("You have no notifications.")}
        >
          <Bell className="h-5 w-5" />
        </button>
        <button type="button" aria-label="Help" className={iconBtn} onClick={() => notify("Help centre is not available yet.")}>
          <CircleHelp className="h-5 w-5" />
        </button>
        <button type="button" aria-label="Settings" className={iconBtn} onClick={() => notify("Settings are not available yet.")}>
          <Settings className="h-5 w-5" />
        </button>
        <div className="relative" ref={menuRef}>
          <button
            type="button"
            aria-label="Account menu"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
            className="ml-1 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB]"
          >
            <Avatar name={name} size={28} />
          </button>
          {menuOpen && (
            <div role="menu" className="absolute right-0 top-10 z-30 w-64 rounded border border-[#DCDFE4] bg-white py-2 shadow-lg">
              <div className="border-b border-[#DCDFE4] px-4 pb-2">
                <p className="truncate text-sm font-semibold text-[#292A2E]">{name}</p>
                <p className="truncate text-xs text-[#626F86]">{me?.email}</p>
              </div>
              <button
                role="menuitem"
                type="button"
                onClick={onLogout}
                className="mt-1 w-full px-4 py-2 text-left text-sm text-[#292A2E] hover:bg-[#091E420F]"
              >
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
