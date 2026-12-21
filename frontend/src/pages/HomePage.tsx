import { useCallback, useEffect, useState } from "react"
import { CheckSquare, MessageSquare, Star } from "lucide-react"

import { Avatar } from "@/components/layout/Avatar"
import { CreateIssueDialog } from "@/components/layout/CreateIssueDialog"
import { Sidebar } from "@/components/layout/Sidebar"
import { SettingsDialog } from "@/components/layout/SettingsDialog"
import { TopBar } from "@/components/layout/TopBar"
import { recencyGroup, relativeTime } from "@/components/layout/util"
import {
  SESSION_EXPIRED_EVENT,
  getAssignedCount,
  getIssues,
  getMe,
  getProjects,
  logout,
  recordView,
  starIssue,
  unstarIssue,
  type HomeTab,
  type IssueListItem,
  type Me,
  type Project,
} from "@/lib/api"
import { clearSession } from "@/lib/auth"
import { useTheme } from "@/lib/theme"
import { navigate } from "@/lib/router"

const TABS: { id: HomeTab; label: string }[] = [
  { id: "recommended", label: "Recommended" },
  { id: "assigned", label: "Assigned to me" },
  { id: "starred", label: "Starred" },
  { id: "worked_on", label: "Worked on" },
  { id: "viewed", label: "Viewed" },
]

const EMPTY: Record<HomeTab, string> = {
  recommended: "Nothing to recommend yet. Create an issue to get started.",
  assigned: "No issues are assigned to you.",
  starred: "Star an issue to find it here quickly.",
  worked_on: "Issues you create, comment on or log work against appear here.",
  viewed: "Issues you open will appear here.",
}

export default function HomePage() {
  const [me, setMe] = useState<Me | null>(null)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const { choice: theme, setChoice: setTheme, darkClass } = useTheme()
  const [projects, setProjects] = useState<Project[]>([])
  const [tab, setTab] = useState<HomeTab>("worked_on")
  const [issues, setIssues] = useState<IssueListItem[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [assigned, setAssigned] = useState(0)
  const [sideData, setSideData] = useState<{ recent: IssueListItem[]; starred: IssueListItem[] }>({
    recent: [],
    starred: [],
  })
  const [sidebarOpen, setSidebarOpen] = useState(() => window.innerWidth >= 1024)
  const [creating, setCreating] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)
  const [reload, setReload] = useState(0)

  const notify = useCallback((m: string) => setNotice(m), [])

  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(null), 3500)
    return () => clearTimeout(t)
  }, [notice])

  useEffect(() => {
    const expired = () => navigate("/login", { replace: true })
    window.addEventListener(SESSION_EXPIRED_EVENT, expired)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, expired)
  }, [])

  // Static data: profile, spaces.
  useEffect(() => {
    getMe().then(setMe).catch(() => undefined)
    getProjects().then(setProjects).catch((e: Error) => setNotice(e.message))
  }, [reload])

  // Sidebar + badge data.
  useEffect(() => {
    getAssignedCount().then((r) => setAssigned(r.count)).catch(() => undefined)
    Promise.all([getIssues("viewed"), getIssues("starred")])
      .then(([recent, starred]) => setSideData({ recent, starred }))
      .catch(() => undefined)
  }, [reload])

  // Active tab list.
  useEffect(() => {
    let stale = false
    setIssues(null)
    setError(null)
    getIssues(tab)
      .then((r) => !stale && setIssues(r))
      .catch((e: Error) => !stale && setError(e.message))
    return () => {
      stale = true
    }
  }, [tab, reload])

  async function handleLogout() {
    await logout()
    clearSession()
    navigate("/login", { replace: true })
  }

  async function openIssue(issue: IssueListItem) {
    try {
      await recordView(issue.issue_key)
      setNotice(`${issue.issue_key} recorded in Viewed. Issue detail pages are coming soon.`)
      setReload((n) => n + 1)
    } catch (e) {
      setNotice((e as Error).message)
    }
  }

  async function toggleStar(issue: IssueListItem) {
    try {
      await (issue.is_starred ? unstarIssue(issue.issue_key) : starIssue(issue.issue_key))
      setReload((n) => n + 1)
    } catch (e) {
      setNotice((e as Error).message)
    }
  }

  const groups: [string, IssueListItem[]][] = []
  for (const i of issues ?? []) {
    const g = recencyGroup(i.activity_at)
    const last = groups[groups.length - 1]
    if (last?.[0] === g) last[1].push(i)
    else groups.push([g, [i]])
  }

  const selectTab = (t: HomeTab) => {
    setTab(t)
    if (window.innerWidth < 1024) setSidebarOpen(false)
  }

  return (
    <div className={`fixed inset-0 flex flex-col overflow-hidden bg-white text-left font-sans text-[#292A2E] ${darkClass}`}>
      <TopBar
        me={me}
        onToggleSidebar={() => setSidebarOpen((o) => !o)}
        onCreate={() => setCreating(true)}
        onLogout={handleLogout}
        onOpenIssue={openIssue}
        notify={notify}
        theme={theme}
        onTheme={setTheme}
        onOpenSettings={() => setSettingsOpen(true)}
      />
      {settingsOpen && <SettingsDialog me={me} onSaved={setMe} onClose={() => setSettingsOpen(false)} />}
      <div className="relative flex min-h-0 flex-1">
        {sidebarOpen && (
          <>
            <button
              type="button"
              aria-label="Close sidebar"
              className="absolute inset-0 z-10 bg-black/30 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <div className="absolute inset-y-0 left-0 z-20 lg:static lg:z-auto">
              <Sidebar
                projects={projects}
                recent={sideData.recent}
                starred={sideData.starred}
                onSelectTab={selectTab}
                onOpenProject={(p) => notify(`Space pages for ${p.name} are coming soon.`)}
                onCreateProject={() => notify("Creating spaces from the UI is coming soon.")}
                notify={notify}
              />
            </div>
          </>
        )}
        <main className="min-h-0 flex-1 overflow-y-auto px-4 py-10 sm:px-8">
          <div className="mx-auto max-w-[1216px]">
            <section aria-labelledby="rec-spaces">
              <div className="flex items-center justify-between">
                <h2 id="rec-spaces" className="text-base font-semibold">Recommended spaces</h2>
                <button type="button" className="text-sm hover:underline" onClick={() => notify("The spaces directory is coming soon.")}>
                  View all spaces
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-3">
                {projects.filter((p) => !p.is_archived).slice(0, 3).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => notify(`Space pages for ${p.name} are coming soon.`)}
                    className="flex w-[230px] items-center gap-3 rounded border border-[#DCDFE4] p-4 text-left shadow-sm hover:bg-[#F7F8F9]"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded bg-[#1868DB] text-xs font-bold text-white">
                      {p.key.slice(0, 2)}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-semibold">{p.name}</span>
                      <span className="block text-xs text-[#44546F]">
                        {p.project_type === "business" ? "Business space" : "Software space"}
                      </span>
                    </span>
                  </button>
                ))}
                {projects.length === 0 && <p className="text-sm text-[#626F86]">You have no spaces yet.</p>}
              </div>
            </section>

            <section className="mt-10" aria-labelledby="for-you">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="for-you" className="text-base font-semibold">For you</h2>
                <div role="tablist" aria-label="For you" className="flex flex-wrap rounded bg-[#F1F2F4] p-0.5">
                  {TABS.map((t) => (
                    <button
                      key={t.id}
                      role="tab"
                      type="button"
                      aria-selected={tab === t.id}
                      onClick={() => setTab(t.id)}
                      className={`flex h-8 items-center gap-2 rounded px-3 text-sm ${
                        tab === t.id ? "bg-white font-medium shadow-sm" : "text-[#44546F] hover:bg-[#091E420F]"
                      }`}
                    >
                      {t.label}
                      {t.id === "assigned" && assigned > 0 && (
                        <span className="rounded bg-[#CFE1FD] px-1.5 text-xs font-semibold text-[#1558BC]">{assigned}</span>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6 min-h-40" aria-live="polite">
                {error ? (
                  <div role="alert" className="text-sm text-[#AE2E24]">
                    {error}{" "}
                    <button type="button" className="underline" onClick={() => setReload((n) => n + 1)}>Retry</button>
                  </div>
                ) : issues === null ? (
                  <p className="text-sm text-[#626F86]">Loading…</p>
                ) : issues.length === 0 ? (
                  <p className="text-sm text-[#626F86]">{EMPTY[tab]}</p>
                ) : (
                  groups.map(([label, items]) => (
                    <div key={label} className="mb-4">
                      <h3 className="py-2 text-sm font-medium text-[#44546F]">{label}</h3>
                      <ul>
                        {items.map((i) => (
                          <li key={i.id} className="group flex items-center gap-3 rounded px-1 py-2 hover:bg-[#F7F8F9]">
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-[#E9F2FF] text-[#1868DB]">
                              {i.issue_type === "Task" ? <CheckSquare className="h-4 w-4" /> : <MessageSquare className="h-4 w-4" />}
                            </span>
                            <button type="button" onClick={() => openIssue(i)} className="min-w-0 flex-1 text-left">
                              <span className="block truncate text-sm">{i.summary}</span>
                              <span className="block truncate text-xs text-[#626F86]">
                                {[i.issue_type, i.issue_key, i.project_name].filter(Boolean).join(" • ")}
                              </span>
                            </button>
                            <button
                              type="button"
                              aria-label={i.is_starred ? `Unstar ${i.issue_key}` : `Star ${i.issue_key}`}
                              aria-pressed={i.is_starred}
                              onClick={() => toggleStar(i)}
                              className="rounded p-1 hover:bg-[#091E420F]"
                            >
                              <Star className={`h-4 w-4 ${i.is_starred ? "fill-[#F5CD47] text-[#F5CD47]" : "text-[#626F86]"}`} />
                            </button>
                            <span className="hidden -space-x-1 sm:flex">
                              {i.participants.map((n) => <Avatar key={n} name={n} size={24} />)}
                            </span>
                            <span className="hidden w-28 text-right text-sm text-[#44546F] sm:block">
                              {relativeTime(i.activity_at)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))
                )}
              </div>
            </section>

            <div className="mt-8 text-center">
              <button
                type="button"
                className="text-sm text-[#44546F] hover:underline"
                onClick={() => notify("Thanks! Feedback collection isn't connected yet.")}
              >
                Give us feedback
              </button>
            </div>
          </div>
        </main>
      </div>

      {notice && (
        <div role="status" className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded bg-[#292A2E] px-4 py-2 text-sm text-white shadow-lg">
          {notice}
        </div>
      )}
      {creating && (
        <CreateIssueDialog
          projects={projects.filter((p) => !p.is_archived)}
          onClose={() => setCreating(false)}
          onCreated={(key) => {
            setCreating(false)
            setNotice(`Created ${key}`)
            setTab("worked_on")
            setReload((n) => n + 1)
          }}
        />
      )}
    </div>
  )
}
