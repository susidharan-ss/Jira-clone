import { useState, type FormEvent, type ReactNode } from "react"

import { formatDateTime, formatMinutes } from "@/components/issue/format"
import { LoadError } from "@/components/issue/LoadError"
import type { useLoad } from "@/components/issue/useLoad"
import { Avatar } from "@/components/layout/Avatar"
import {
  addComment,
  addWorklog,
  type IssueComment,
  type IssueHistoryEntry,
  type IssueWorklog,
} from "@/lib/api"

type Loaded<T> = ReturnType<typeof useLoad<T>>

interface Props {
  issueKey: string
  comments: Loaded<IssueComment[]>
  worklogs: Loaded<IssueWorklog[]>
  history: Loaded<IssueHistoryEntry[]>
  userName: (id: string | null) => string
  /** Human-readable form of a history entry's old or new value. */
  valueLabel: (field: string, value: string | null) => string
  onWorkLogged: () => void
}

const TABS = [
  { id: "comments", label: "Comments" },
  { id: "worklog", label: "Work log" },
  { id: "history", label: "History" },
] as const

const input =
  "rounded border border-[#8590A2] bg-white px-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#1868DB]"
const submitButton =
  "h-8 rounded bg-[#1868DB] px-3 text-sm font-medium text-white hover:bg-[#1558BC] disabled:opacity-60"

export function ActivityTabs({ issueKey, comments, worklogs, history, userName, valueLabel, onWorkLogged }: Props) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("comments")

  return (
    <section aria-label="Activity">
      <div role="tablist" aria-label="Activity" className="inline-flex rounded bg-[#F1F2F4] p-0.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            type="button"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`h-8 rounded px-3 text-sm ${
              tab === t.id ? "bg-white font-medium shadow-sm" : "text-[#44546F] hover:bg-[#091E420F]"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Panels stay mounted so a half-written draft survives switching tabs. */}
      <div role="tabpanel" hidden={tab !== "comments"} className="mt-4 space-y-4">
        <CommentForm
          issueKey={issueKey}
          onAdded={() => {
            comments.reload()
            history.reload()
          }}
        />
        <Entries state={comments} empty="No comments yet.">
          {(c) => (
            <Entry key={c.id} name={userName(c.author_id)} title="" when={c.created_at}>
              <p className="whitespace-pre-wrap break-words text-sm">{c.body}</p>
            </Entry>
          )}
        </Entries>
      </div>

      <div role="tabpanel" hidden={tab !== "worklog"} className="mt-4 space-y-4">
        <WorklogForm
          issueKey={issueKey}
          onAdded={() => {
            worklogs.reload()
            onWorkLogged()
          }}
        />
        <Entries state={worklogs} empty="No work has been logged yet.">
          {(w) => (
            <Entry
              key={w.id}
              name={userName(w.user_id)}
              title={`logged ${formatMinutes(w.time_spent_minutes)}`}
              when={w.started_at}
            >
              {w.comment && <p className="whitespace-pre-wrap break-words text-sm">{w.comment}</p>}
            </Entry>
          )}
        </Entries>
      </div>

      <div role="tabpanel" hidden={tab !== "history"} className="mt-4">
        <Entries state={history} empty="No history yet.">
          {(h) => (
            <Entry
              key={h.id}
              name={userName(h.user_id)}
              title={
                h.field === "created"
                  ? "created the issue"
                  : h.field === "comment"
                    ? "added a comment"
                    : `changed ${h.field.replace(/_id$/, "").replace(/_/g, " ")}`
              }
              when={h.changed_at}
            >
              {h.field !== "created" && h.field !== "comment" && (
                <p className="break-words text-sm">
                  {valueLabel(h.field, h.old_value)} → {valueLabel(h.field, h.new_value)}
                </p>
              )}
            </Entry>
          )}
        </Entries>
      </div>
    </section>
  )
}

function Entries<T>({ state, empty, children }: { state: Loaded<T[]>; empty: string; children: (item: T) => ReactNode }) {
  return (
    <>
      {state.error && <LoadError message={state.error.message} onRetry={state.reload} />}
      {state.data === null ? (
        !state.error && <p className="text-sm text-[#626F86]">Loading…</p>
      ) : state.data.length === 0 ? (
        <p className="text-sm text-[#626F86]">{empty}</p>
      ) : (
        <ul className="space-y-4">{state.data.map(children)}</ul>
      )}
    </>
  )
}

function Entry({ name, title, when, children }: { name: string; title: string; when: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <Avatar name={name} size={28} />
      <div className="min-w-0 flex-1">
        <p className="text-sm">
          <span className="font-semibold">{name}</span> {title}{" "}
          <span className="text-xs text-[#626F86]">{formatDateTime(when)}</span>
        </p>
        {children}
      </div>
    </li>
  )
}

/** Shared submit state: blocks double submits and keeps the draft on failure. */
function useSubmit() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function run(action: () => Promise<void>) {
    setBusy(true)
    setError(null)
    try {
      await action()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return { busy, error, setError, run }
}

function CommentForm({ issueKey, onAdded }: { issueKey: string; onAdded: () => void }) {
  const [body, setBody] = useState("")
  const { busy, error, run } = useSubmit()

  function submit(e: FormEvent) {
    e.preventDefault()
    if (!body.trim()) return
    run(async () => {
      await addComment(issueKey, body.trim())
      setBody("")
      onAdded()
    })
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <textarea
        aria-label="Add a comment"
        placeholder="Add a comment…"
        rows={3}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        className={`${input} w-full py-2`}
      />
      {error && <p role="alert" className="text-sm text-[#AE2E24]">{error}</p>}
      <button type="submit" disabled={busy || !body.trim()} className={submitButton}>
        {busy ? "Saving…" : "Add comment"}
      </button>
    </form>
  )
}

function WorklogForm({ issueKey, onAdded }: { issueKey: string; onAdded: () => void }) {
  const [hours, setHours] = useState("")
  const [minutes, setMinutes] = useState("")
  const [comment, setComment] = useState("")
  const { busy, error, setError, run } = useSubmit()

  function submit(e: FormEvent) {
    e.preventDefault()
    const total = Number(hours) * 60 + Number(minutes)
    if (!Number.isInteger(total) || total < 1) return setError("Enter the time spent (at least 1 minute).")
    run(async () => {
      await addWorklog(issueKey, { time_spent_minutes: total, comment: comment.trim() || undefined })
      setHours("")
      setMinutes("")
      setComment("")
      onAdded()
    })
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-xs font-semibold text-[#44546F]">
          Hours
          <input type="number" min={0} step={1} value={hours} onChange={(e) => setHours(e.target.value)} className={`${input} mt-1 block h-8 w-20 font-normal`} />
        </label>
        <label className="text-xs font-semibold text-[#44546F]">
          Minutes
          <input type="number" min={0} step={1} value={minutes} onChange={(e) => setMinutes(e.target.value)} className={`${input} mt-1 block h-8 w-20 font-normal`} />
        </label>
        <label className="min-w-40 flex-1 text-xs font-semibold text-[#44546F]">
          Work description
          <input type="text" value={comment} onChange={(e) => setComment(e.target.value)} className={`${input} mt-1 block h-8 w-full font-normal`} />
        </label>
      </div>
      {error && <p role="alert" className="text-sm text-[#AE2E24]">{error}</p>}
      <button type="submit" disabled={busy} className={submitButton}>
        {busy ? "Saving…" : "Log time"}
      </button>
    </form>
  )
}
