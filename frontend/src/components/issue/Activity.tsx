import { useState, type FormEvent } from "react"

import { ErrorMessage, ResourceList } from "@/components/issue/ResourceView"
import { formatDateTime, formatDuration } from "@/components/issue/format"
import type { Resource } from "@/components/issue/useResource"
import { Avatar } from "@/components/layout/Avatar"
import { Button } from "@/components/ui/button"
import {
  addComment,
  addWorklog,
  type IssueComment,
  type IssueHistoryEntry,
  type IssueWorklog,
} from "@/lib/api"

const TABS = [
  { id: "comments", label: "Comments" },
  { id: "worklog", label: "Work log" },
  { id: "history", label: "History" },
] as const

const inputCls =
  "rounded border border-[#DCDFE4] bg-white px-2 py-1.5 text-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB]"
const submitCls = "h-8 rounded bg-[#1868DB] text-white hover:bg-[#1558BC]"

function Entry({ name, when, children }: { name: string; when: string; children: React.ReactNode }) {
  return (
    <li className="flex gap-3">
      <Avatar name={name} size={28} />
      <div className="min-w-0 flex-1 text-sm">
        <p>
          <span className="font-semibold">{name}</span>{" "}
          <span className="text-xs text-[#626F86]">{formatDateTime(when)}</span>
        </p>
        {children}
      </div>
    </li>
  )
}

function CommentForm({ issueKey, onAdded }: { issueKey: string; onAdded: () => void }) {
  const [body, setBody] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      await addComment(issueKey, body.trim())
      setBody("")
      onAdded()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mb-5 space-y-2">
      <textarea
        aria-label="Add a comment"
        placeholder="Add a comment…"
        rows={3}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        className={`${inputCls} w-full`}
      />
      {error && <ErrorMessage message={error} />}
      <Button type="submit" size="sm" disabled={busy || !body.trim()} className={submitCls}>
        {busy ? "Saving…" : "Add comment"}
      </Button>
    </form>
  )
}

function WorklogForm({ issueKey, onAdded }: { issueKey: string; onAdded: () => void }) {
  const [hours, setHours] = useState("")
  const [minutes, setMinutes] = useState("")
  const [comment, setComment] = useState("")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(e: FormEvent) {
    e.preventDefault()
    const total = Number(hours) * 60 + Number(minutes)
    if (total < 1) {
      setError("Enter the time spent.")
      return
    }
    setBusy(true)
    setError(null)
    try {
      await addWorklog(issueKey, { time_spent_minutes: total, comment: comment.trim() || undefined })
      setHours("")
      setMinutes("")
      setComment("")
      onAdded()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="mb-5 space-y-2">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <label className="flex items-center gap-1">
          <input type="number" min={0} step={1} value={hours} onChange={(e) => setHours(e.target.value)} className={`${inputCls} w-20`} />
          hours
        </label>
        <label className="flex items-center gap-1">
          <input type="number" min={0} step={1} value={minutes} onChange={(e) => setMinutes(e.target.value)} className={`${inputCls} w-20`} />
          minutes
        </label>
        <input
          aria-label="Work description"
          placeholder="What did you work on? (optional)"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          className={`${inputCls} min-w-48 flex-1`}
        />
      </div>
      {error && <ErrorMessage message={error} />}
      <Button type="submit" size="sm" disabled={busy} className={submitCls}>
        {busy ? "Saving…" : "Log time"}
      </Button>
    </form>
  )
}

export function Activity({
  issueKey,
  comments,
  worklogs,
  history,
  userName,
  describeChange,
  onCommentAdded,
  onTimeLogged,
}: {
  issueKey: string
  comments: Resource<IssueComment[]>
  worklogs: Resource<IssueWorklog[]>
  history: Resource<IssueHistoryEntry[]>
  userName: (id: string | null) => string
  describeChange: (entry: IssueHistoryEntry) => string
  onCommentAdded: () => void
  onTimeLogged: () => void
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("comments")

  return (
    <section aria-label="Activity" className="mt-8">
      <h2 className="text-base font-semibold">Activity</h2>
      <div role="tablist" aria-label="Activity" className="mt-2 inline-flex rounded bg-[#F1F2F4] p-0.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            id={`tab-${t.id}`}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => setTab(t.id)}
            className={`h-8 rounded px-3 text-sm ${
              tab === t.id ? "bg-white font-medium shadow-sm" : "text-[#44546F] hover:bg-[#091E420F]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Panels stay mounted so unsent drafts survive switching tabs. */}
      <div role="tabpanel" id="panel-comments" aria-labelledby="tab-comments" hidden={tab !== "comments"} className="mt-4">
        <CommentForm issueKey={issueKey} onAdded={onCommentAdded} />
        <ResourceList resource={comments} empty="No comments yet.">
          {(c) => (
            <Entry key={c.id} name={userName(c.author_id)} when={c.created_at}>
              <p className="whitespace-pre-wrap break-words">{c.body}</p>
            </Entry>
          )}
        </ResourceList>
      </div>
      <div role="tabpanel" id="panel-worklog" aria-labelledby="tab-worklog" hidden={tab !== "worklog"} className="mt-4">
        <WorklogForm issueKey={issueKey} onAdded={onTimeLogged} />
        <ResourceList resource={worklogs} empty="No work has been logged yet.">
          {(w) => (
            <Entry key={w.id} name={userName(w.user_id)} when={w.started_at}>
              <p>Logged {formatDuration(w.time_spent_minutes)}</p>
              {w.comment && <p className="whitespace-pre-wrap break-words text-[#44546F]">{w.comment}</p>}
            </Entry>
          )}
        </ResourceList>
      </div>
      <div role="tabpanel" id="panel-history" aria-labelledby="tab-history" hidden={tab !== "history"} className="mt-4">
        <ResourceList resource={history} empty="No history yet.">
          {(h) => (
            <Entry key={h.id} name={userName(h.user_id)} when={h.changed_at}>
              <p className="break-words">{describeChange(h)}</p>
            </Entry>
          )}
        </ResourceList>
      </div>
    </section>
  )
}
