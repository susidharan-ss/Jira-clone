import { useEffect, useRef, useState, type FormEvent } from "react"
import { X } from "lucide-react"

import {
  createIssue,
  getIssueTypes,
  getPriorities,
  getProjectMembers,
  type LookupItem,
  type Project,
  type ProjectMember,
} from "@/lib/api"

interface Props {
  projects: Project[]
  onClose: () => void
  onCreated: (key: string) => void
}

const picker =
  "h-8 min-w-0 max-w-[14rem] rounded border border-[#8590A2] bg-white px-2 text-sm text-[#292A2E] focus:outline-none focus:ring-2 focus:ring-[#1868DB]"
const pill =
  "h-8 rounded-full border border-[#8590A2] bg-white px-3 text-xs font-semibold text-[#44546F] focus:outline-none focus:ring-2 focus:ring-[#1868DB]"

export function CreateIssueDialog({ projects, onClose, onCreated }: Props) {
  const [chosenProjectId, setProjectId] = useState("")
  // Spaces can arrive after the dialog opens, so fall back to the first one.
  const projectId = chosenProjectId || (projects[0]?.id ?? "")
  const [types, setTypes] = useState<LookupItem[]>([])
  const [typeId, setTypeId] = useState("")
  const [priorities, setPriorities] = useState<LookupItem[]>([])
  const [priorityId, setPriorityId] = useState("")
  const [members, setMembers] = useState<ProjectMember[]>([])
  const [assigneeId, setAssigneeId] = useState("")
  const [summary, setSummary] = useState("")
  const [description, setDescription] = useState("")
  const [dueDate, setDueDate] = useState("")
  const [createAnother, setCreateAnother] = useState(false)
  const [createdKey, setCreatedKey] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const summaryRef = useRef<HTMLInputElement>(null)
  const dueDateRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    getIssueTypes()
      .then((t) => {
        setTypes(t)
        setTypeId(t.find((x) => x.name === "Task")?.id ?? t[0]?.id ?? "")
      })
      .catch(() => setTypes([]))
    getPriorities()
      .then((p) => {
        setPriorities(p)
        setPriorityId(p.find((x) => x.name === "Medium")?.id ?? "")
      })
      .catch(() => setPriorities([]))
  }, [])

  useEffect(() => {
    if (!projectId) return
    // Ignore a late response for a space that is no longer selected.
    let current = true
    getProjectMembers(projectId)
      .then((m) => current && setMembers(m))
      .catch(() => current && setMembers([]))
    return () => {
      current = false
    }
  }, [projectId])

  // With "Create another" the parent hears about new issues only when the dialog closes.
  function close() {
    if (busy) return
    if (createdKey) onCreated(createdKey)
    else onClose()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && !e.isComposing && close()
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  })

  const canCreate = summary.trim() !== "" && projectId !== "" && !busy

  function openDatePicker() {
    try {
      dueDateRef.current?.showPicker()
    } catch {
      // Browsers without showPicker() open the picker on click.
      dueDateRef.current?.click()
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!canCreate) return
    setBusy(true)
    setError(null)
    try {
      const issue = await createIssue(projectId, {
        summary: summary.trim(),
        ...(description.trim() ? { description: description.trim() } : {}),
        ...(typeId ? { issue_type_id: typeId } : {}),
        ...(priorityId ? { priority_id: priorityId } : {}),
        ...(dueDate ? { due_date: dueDate } : {}),
        ...(assigneeId ? { assignee_id: assigneeId } : {}),
      })
      if (!createAnother) return onCreated(issue.issue_key)
      setCreatedKey(issue.issue_key)
      setSummary("")
      setDescription("")
      setBusy(false)
      summaryRef.current?.focus()
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-start justify-center bg-black/20 px-4 pb-4 pt-[calc(3rem+60px)]">
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-label="Create work item"
        className="flex max-h-full w-full max-w-[800px] flex-col overflow-y-auto rounded-lg bg-white shadow-xl"
      >
        <div className="flex items-start gap-2 px-6 pt-5">
          <div className="flex min-w-0 flex-1 flex-wrap gap-2">
            <select
              aria-label="Space"
              value={projectId}
              disabled={projects.length === 0}
              onChange={(e) => {
                setProjectId(e.target.value)
                setAssigneeId("")
                setMembers([])
              }}
              className={`${picker} disabled:opacity-50`}
            >
              {projects.length === 0 && <option value="">No space</option>}
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name} ({p.key})</option>
              ))}
            </select>
            <select aria-label="Issue type" value={typeId} onChange={(e) => setTypeId(e.target.value)} className={picker}>
              {types.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="ml-auto flex h-8 w-8 shrink-0 items-center justify-center rounded text-[#44546F] hover:bg-[#091E420F]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="px-6 py-4">
          <input
            ref={summaryRef}
            autoFocus
            aria-label="Summary"
            placeholder="Add work item summary"
            value={summary}
            maxLength={500}
            readOnly={busy}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full bg-transparent text-2xl font-semibold text-[#292A2E] placeholder:text-[#8590A2] focus:outline-none"
          />
          {projects.length === 0 && (
            <p className="mt-1 text-xs text-[#AE2E24]">You need a space before you can create work items.</p>
          )}
          <textarea
            aria-label="Description"
            placeholder="Add a description or type / for actions"
            value={description}
            rows={5}
            readOnly={busy}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-3 w-full resize-y bg-transparent text-sm text-[#292A2E] placeholder:text-[#8590A2] focus:outline-none"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <select aria-label="Assignee" value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} className={`${pill} max-w-[12rem]`}>
              <option value="">Automatic</option>
              {members.map((m) => (
                <option key={m.user_id} value={m.user_id}>{m.user_username}</option>
              ))}
            </select>
            <button type="button" disabled title="Coming soon" className={`${pill} opacity-50`}>Parent</button>
            <select aria-label="Priority" value={priorityId} onChange={(e) => setPriorityId(e.target.value)} className={pill}>
              <option value="">None</option>
              {priorities.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <button type="button" disabled title="Coming soon" className={`${pill} opacity-50`}>Labels</button>
            <div className="relative flex items-center gap-1">
              <button type="button" onClick={openDatePicker} className={pill}>
                {dueDate
                  ? new Date(`${dueDate}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
                  : "Due date"}
              </button>
              {dueDate && (
                <button
                  type="button"
                  onClick={() => setDueDate("")}
                  aria-label="Clear due date"
                  className="flex h-6 w-6 items-center justify-center rounded-full text-[#44546F] hover:bg-[#091E420F]"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
              {/* Hidden; only anchors and supplies the native date picker. */}
              <input
                ref={dueDateRef}
                type="date"
                tabIndex={-1}
                aria-hidden="true"
                value={dueDate}
                max="9999-12-31"
                onChange={(e) => setDueDate(e.target.value)}
                className="pointer-events-none absolute bottom-0 left-0 h-0 w-0 opacity-0"
              />
            </div>
          </div>
        </div>

        {error && <p role="alert" className="px-6 pb-3 text-sm text-[#AE2E24]">{error}</p>}

        <div className="flex flex-wrap items-center gap-3 border-t border-[#091E4224] px-6 py-4">
          <label className="flex items-center gap-2 text-sm text-[#44546F]">
            <input
              type="checkbox"
              checked={createAnother}
              onChange={(e) => setCreateAnother(e.target.checked)}
              className="h-4 w-4 accent-[#1868DB]"
            />
            Create another
          </label>
          <span role="status" className="text-sm text-[#44546F]">{createdKey && `Created ${createdKey}`}</span>
          <button
            type="submit"
            disabled={!canCreate}
            className="ml-auto h-8 rounded bg-[#1868DB] px-3 text-sm font-semibold text-white hover:bg-[#1558BC] disabled:opacity-50"
          >
            {busy ? "Creating…" : "Create"}
          </button>
        </div>
      </form>
    </div>
  )
}
