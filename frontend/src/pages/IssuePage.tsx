import { useCallback, useEffect, useRef, useState } from "react"
import { ArrowLeft, Star } from "lucide-react"

import { Activity } from "@/components/issue/Activity"
import { ErrorMessage } from "@/components/issue/ResourceView"
import { StatusMenu } from "@/components/issue/StatusMenu"
import { formatDate, formatDateTime, formatDuration } from "@/components/issue/format"
import { useResource } from "@/components/issue/useResource"
import {
  ApiError,
  getComments,
  getHistory,
  getIssue,
  getIssueListItem,
  getIssueStatuses,
  getMe,
  getPriorities,
  getProjectMembers,
  getWorklogs,
  recordView,
  starIssue,
  transitionIssue,
  unstarIssue,
  type IssueHistoryEntry,
  type ProjectMember,
} from "@/lib/api"
import { Link } from "@/lib/router"
import { useTheme } from "@/lib/theme"

/** Mounted with key={issueKey}, so all state belongs to a single issue. */
export default function IssuePage({ issueKey }: { issueKey: string }) {
  const { darkClass } = useTheme()

  const issue = useResource(useCallback(() => getIssue(issueKey), [issueKey]))
  const listItem = useResource(useCallback(() => getIssueListItem(issueKey), [issueKey]))
  const comments = useResource(useCallback(() => getComments(issueKey), [issueKey]))
  const worklogs = useResource(useCallback(() => getWorklogs(issueKey), [issueKey]))
  const history = useResource(useCallback(() => getHistory(issueKey), [issueKey]))
  const me = useResource(getMe)
  const statuses = useResource(getIssueStatuses)
  const priorities = useResource(getPriorities)
  const projectId = issue.data?.project_id
  const members = useResource(
    useCallback(
      () => (projectId ? getProjectMembers(projectId) : Promise.resolve<ProjectMember[]>([])),
      [projectId]
    )
  )

  const [actionError, setActionError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // The ref stops StrictMode's double effect from sending two view requests.
  const viewed = useRef(false)
  useEffect(() => {
    if (viewed.current) return
    viewed.current = true
    recordView(issueKey).catch((e: Error) => setActionError(e.message))
  }, [issueKey])

  async function run(action: () => Promise<unknown>) {
    setBusy(true)
    setActionError(null)
    try {
      await action()
    } catch (e) {
      setActionError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const changeStatus = (statusId: string) =>
    run(async () => {
      await transitionIssue(issueKey, statusId)
      await Promise.all([issue.reload(), history.reload()])
    })

  const toggleStar = (starred: boolean) =>
    run(async () => {
      await (starred ? unstarIssue(issueKey) : starIssue(issueKey))
      await listItem.reload()
    })

  function userName(id: string | null): string {
    if (!id) return "Unknown user"
    if (id === me.data?.id) return me.data.full_name || me.data.username
    if (id === listItem.data?.assignee_id && listItem.data.assignee_name) return listItem.data.assignee_name
    return members.data?.find((m) => m.user_id === id)?.user_username ?? "Unknown user"
  }

  function describeChange({ field, old_value, new_value }: IssueHistoryEntry): string {
    if (field === "created") return "created the issue"
    if (field === "comment") return "added a comment"
    const name = field.replace(/_id$/, "").replace(/_/g, " ")
    const value = (v: string | null) => {
      if (v === null) return "None"
      if (name === "status") return statuses.data?.find((s) => s.id === v)?.name ?? "Unknown status"
      if (name === "priority") return priorities.data?.find((p) => p.id === v)?.name ?? "Unknown priority"
      if (name === "assignee" || name === "reporter") return userName(v)
      return v
    }
    return `changed ${name}: ${value(old_value)} → ${value(new_value)}`
  }

  const data = issue.data
  const notFound = issue.error instanceof ApiError && issue.error.status === 404
  const lookupError = statuses.error ?? priorities.error ?? members.error ?? listItem.error ?? me.error
  const starred = listItem.data?.is_starred ?? false
  const priorityName = data?.priority_id
    ? (priorities.data?.find((p) => p.id === data.priority_id)?.name ?? "Unknown")
    : "None"

  const details: [string, string][] = data
    ? [
        ["Assignee", data.assignee_id ? userName(data.assignee_id) : "Unassigned"],
        ["Reporter", data.reporter_id ? userName(data.reporter_id) : "None"],
        ["Priority", priorityName],
        ["Start date", formatDate(data.start_date)],
        ["Due date", formatDate(data.due_date)],
        ["Time logged", formatDuration(data.time_spent_minutes)],
        ["Created", formatDateTime(data.created_at)],
        ["Updated", formatDateTime(data.updated_at)],
      ]
    : []

  return (
    <div className={`fixed inset-0 overflow-y-auto bg-white text-left font-sans text-[#292A2E] ${darkClass}`}>
      <main className="mx-auto max-w-[1216px] px-4 py-6 sm:px-8">
        <Link href="/home" className="inline-flex items-center gap-1 text-sm text-[#44546F] hover:underline">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        {!data ? (
          <div className="mt-8">
            {notFound ? (
              <p role="alert" className="text-base font-semibold">Issue not found</p>
            ) : issue.error ? (
              <ErrorMessage message={issue.error.message} onRetry={issue.reload} />
            ) : (
              <p className="text-sm text-[#626F86]">Loading…</p>
            )}
          </div>
        ) : (
          <>
            <p className="mt-6 text-sm text-[#626F86]">
              {[listItem.data?.project_name, listItem.data?.issue_type, data.issue_key].filter(Boolean).join(" • ")}
            </p>
            <div className="mt-1 flex items-start gap-3">
              <h1 className="m-0 min-w-0 flex-1 break-words text-2xl font-semibold">{data.summary}</h1>
              {listItem.data && (
                <button
                  type="button"
                  aria-label={starred ? `Unstar ${issueKey}` : `Star ${issueKey}`}
                  aria-pressed={starred}
                  disabled={busy}
                  onClick={() => toggleStar(starred)}
                  className="rounded p-1 hover:bg-[#091E420F]"
                >
                  <Star className={`h-5 w-5 ${starred ? "fill-[#F5CD47] text-[#F5CD47]" : "text-[#626F86]"}`} />
                </button>
              )}
            </div>

            <div className="mt-4">
              <StatusMenu statuses={statuses.data} currentId={data.status_id} busy={busy} onSelect={changeStatus} />
            </div>

            <div className="mt-3 space-y-2">
              {actionError && <ErrorMessage message={actionError} />}
              {issue.error && <ErrorMessage message={issue.error.message} onRetry={issue.reload} />}
              {lookupError && (
                <ErrorMessage
                  message={`Some details could not be loaded. ${lookupError.message}`}
                  onRetry={() => {
                    void statuses.reload()
                    void priorities.reload()
                    void members.reload()
                    void listItem.reload()
                    void me.reload()
                  }}
                />
              )}
            </div>

            <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
              <section
                aria-labelledby="details"
                className="self-start rounded border border-[#DCDFE4] p-4 lg:col-start-2 lg:row-start-1"
              >
                <h2 id="details" className="text-base font-semibold">Details</h2>
                <dl className="mt-3 grid grid-cols-[110px_1fr] gap-y-3 text-sm">
                  {details.map(([label, value]) => (
                    <div key={label} className="contents">
                      <dt className="text-[#626F86]">{label}</dt>
                      <dd className="min-w-0 break-words">{value}</dd>
                    </div>
                  ))}
                </dl>
              </section>

              <div className="min-w-0 lg:col-start-1 lg:row-start-1">
                <h2 className="text-base font-semibold">Description</h2>
                {data.description ? (
                  <p className="mt-2 whitespace-pre-wrap break-words text-sm">{data.description}</p>
                ) : (
                  <p className="mt-2 text-sm text-[#626F86]">No description.</p>
                )}
                <Activity
                  issueKey={issueKey}
                  comments={comments}
                  worklogs={worklogs}
                  history={history}
                  userName={userName}
                  describeChange={describeChange}
                  onCommentAdded={() => {
                    void comments.reload()
                    void history.reload()
                  }}
                  onTimeLogged={() => {
                    void worklogs.reload()
                    void issue.reload()
                  }}
                />
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  )
}
