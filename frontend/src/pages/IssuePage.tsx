import { useCallback, useEffect, useRef, useState } from "react"
import { ArrowLeft, Star } from "lucide-react"

import { ActivityTabs } from "@/components/issue/ActivityTabs"
import { formatDate, formatDateTime, formatMinutes } from "@/components/issue/format"
import { LoadError } from "@/components/issue/LoadError"
import { StatusMenu } from "@/components/issue/StatusMenu"
import { useLoad } from "@/components/issue/useLoad"
import { Avatar } from "@/components/layout/Avatar"
import {
  ApiError,
  SESSION_EXPIRED_EVENT,
  getComments,
  getHistory,
  getIssue,
  getIssueTypes,
  getIssues,
  getMe,
  getPriorities,
  getProjectMembers,
  getStatuses,
  getWorklogs,
  recordView,
  starIssue,
  transitionIssue,
  unstarIssue,
  type Issue,
} from "@/lib/api"
import { Link, navigate } from "@/lib/router"
import { useTheme } from "@/lib/theme"

/** /issues/:issueKey. App keys this by issueKey, so state never leaks between issues. */
export default function IssuePage({ issueKey }: { issueKey: string }) {
  const { darkClass } = useTheme()
  const issue = useLoad(useCallback(() => getIssue(issueKey), [issueKey]))
  const viewed = useRef(false)

  useEffect(() => {
    const expired = () => navigate("/login", { replace: true })
    window.addEventListener(SESSION_EXPIRED_EVENT, expired)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, expired)
  }, [])

  useEffect(() => {
    // The ref stops StrictMode's double effect from recording two concurrent views.
    if (viewed.current) return
    viewed.current = true
    // Not worth interrupting the page over; a missing issue is reported by the load above.
    recordView(issueKey).catch(() => undefined)
  }, [issueKey])

  const notFound = issue.error instanceof ApiError && issue.error.status === 404

  return (
    <div className={`fixed inset-0 overflow-y-auto bg-white text-left font-sans text-[#292A2E] ${darkClass}`}>
      <div className="mx-auto max-w-[1216px] px-4 py-6 sm:px-8">
        <Link href="/home" className="inline-flex items-center gap-1 text-sm text-[#44546F] hover:underline">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>
        <div className="mt-4">
          {issue.data ? (
            <IssueView
              issue={issue.data}
              loadError={issue.error}
              onReload={issue.reload}
              onChange={issue.setData}
            />
          ) : notFound ? (
            <p role="alert" className="text-sm">Issue {issueKey} doesn't exist or you don't have access to it.</p>
          ) : issue.error ? (
            <LoadError message={issue.error.message} onRetry={issue.reload} />
          ) : (
            <p className="text-sm text-[#626F86]">Loading…</p>
          )}
        </div>
      </div>
    </div>
  )
}

interface ViewProps {
  issue: Issue
  loadError: Error | null
  onReload: () => void
  onChange: (issue: Issue) => void
}

function IssueView({ issue, loadError, onReload, onChange }: ViewProps) {
  const key = issue.issue_key
  const projectId = issue.project_id
  const comments = useLoad(useCallback(() => getComments(key), [key]))
  const worklogs = useLoad(useCallback(() => getWorklogs(key), [key]))
  const history = useLoad(useCallback(() => getHistory(key), [key]))
  const statuses = useLoad(getStatuses)
  const priorities = useLoad(getPriorities)
  const types = useLoad(getIssueTypes)
  const members = useLoad(useCallback(() => getProjectMembers(projectId), [projectId]))
  const me = useLoad(getMe)
  const starred = useLoad(
    useCallback(async () => (await getIssues("starred", key)).some((i) => i.issue_key === key), [key])
  )
  const [busy, setBusy] = useState<"status" | "star" | null>(null)
  const [actionError, setActionError] = useState<string | null>(null)

  const lookups = [priorities, types, members, me, starred]
  const lookupError = lookups.find((l) => l.error)

  function userName(id: string | null): string {
    if (!id) return "Unknown user"
    if (me.data?.id === id) return me.data.full_name || me.data.username
    const member = members.data?.find((m) => m.user_id === id)
    if (member) return member.user_username
    return (members.data || members.error) && (me.data || me.error) ? "Unknown user" : "Loading…"
  }

  function valueLabel(field: string, value: string | null): string {
    if (!value) return "None"
    if (field === "assignee_id" || field === "reporter_id") return userName(value)
    const options = { status: statuses, status_id: statuses, priority_id: priorities, issue_type_id: types }
    if (!(field in options)) return value
    return options[field as keyof typeof options].data?.find((o) => o.id === value)?.name ?? "Unknown"
  }

  async function act(kind: "status" | "star", action: () => Promise<void>) {
    setBusy(kind)
    setActionError(null)
    try {
      await action()
    } catch (e) {
      setActionError((e as Error).message)
    } finally {
      setBusy(null)
    }
  }

  const changeStatus = (statusId: string) =>
    act("status", async () => {
      onChange(await transitionIssue(key, statusId))
      onReload() // supersedes any older issue request still in flight
      history.reload()
    })

  const toggleStar = () =>
    act("star", async () => {
      await (starred.data ? unstarIssue(key) : starIssue(key))
      starred.setData(!starred.data)
    })

  const typeName = types.data?.find((t) => t.id === issue.issue_type_id)?.name
  const priorityName = issue.priority_id
    ? (priorities.data?.find((p) => p.id === issue.priority_id)?.name ?? (priorities.data ? "Unknown" : "…"))
    : "None"

  const person = (id: string | null, empty: string) =>
    id ? (
      <span className="flex items-center gap-2">
        <Avatar name={userName(id)} size={24} />
        {userName(id)}
      </span>
    ) : (
      empty
    )

  const details: [string, React.ReactNode][] = [
    ["Assignee", person(issue.assignee_id, "Unassigned")],
    ["Reporter", person(issue.reporter_id, "None")],
    ["Priority", priorityName],
    ["Start date", issue.start_date ? formatDate(issue.start_date) : "None"],
    ["Due date", issue.due_date ? formatDate(issue.due_date) : "None"],
    ["Time spent", issue.time_spent_minutes ? formatMinutes(issue.time_spent_minutes) : "None"],
    ["Created", formatDateTime(issue.created_at)],
    ["Updated", formatDateTime(issue.updated_at)],
  ]

  return (
    <div className="grid gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
      <header className="lg:col-start-1">
        <p className="text-sm text-[#626F86]">{[typeName, key].filter(Boolean).join(" • ")}</p>
        <h1 className="mt-1 break-words text-2xl font-semibold">{issue.summary}</h1>
        <div className="mt-3 flex items-center gap-3">
          {statuses.data ? (
            <StatusMenu statuses={statuses.data} currentId={issue.status_id} busy={busy === "status"} onSelect={changeStatus} />
          ) : statuses.error ? (
            <LoadError message={statuses.error.message} onRetry={statuses.reload} />
          ) : (
            <span className="text-sm text-[#626F86]">Loading status…</span>
          )}
          <button
            type="button"
            aria-label={starred.data ? `Unstar ${key}` : `Star ${key}`}
            aria-pressed={starred.data ?? false}
            disabled={starred.data === null || busy === "star"}
            onClick={toggleStar}
            className="rounded p-1.5 hover:bg-[#091E420F] disabled:opacity-60"
          >
            <Star className={`h-4 w-4 ${starred.data ? "fill-[#F5CD47] text-[#F5CD47]" : "text-[#626F86]"}`} />
          </button>
        </div>
        {actionError && <p role="alert" className="mt-2 text-sm text-[#AE2E24]">{actionError}</p>}
        {loadError && (
          <div className="mt-2">
            <LoadError message={loadError.message} onRetry={onReload} />
          </div>
        )}
      </header>

      <aside
        aria-labelledby="details-title"
        className="rounded border border-[#DCDFE4] p-4 lg:col-start-2 lg:row-span-3 lg:row-start-1"
      >
        <h2 id="details-title" className="mb-3 text-base font-semibold">Details</h2>
        {lookupError?.error && (
          <div className="mb-3">
            <LoadError
              message={`Some details could not be loaded. ${lookupError.error.message}`}
              onRetry={() => lookups.forEach((l) => l.error && l.reload())}
            />
          </div>
        )}
        <dl className="grid grid-cols-[110px_minmax(0,1fr)] gap-y-3 text-sm">
          {details.map(([label, value]) => (
            <div key={label} className="contents">
              <dt className="font-medium text-[#44546F]">{label}</dt>
              <dd className="break-words">{value}</dd>
            </div>
          ))}
        </dl>
      </aside>

      <section aria-labelledby="description-title" className="lg:col-start-1">
        <h2 id="description-title" className="mb-2 text-base font-semibold">Description</h2>
        {issue.description ? (
          <p className="whitespace-pre-wrap break-words text-sm">{issue.description}</p>
        ) : (
          <p className="text-sm text-[#626F86]">No description.</p>
        )}
      </section>

      <div className="lg:col-start-1">
        <ActivityTabs
          issueKey={key}
          comments={comments}
          worklogs={worklogs}
          history={history}
          userName={userName}
          valueLabel={valueLabel}
          onWorkLogged={onReload}
        />
      </div>
    </div>
  )
}
