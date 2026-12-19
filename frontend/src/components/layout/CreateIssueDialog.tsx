import { useEffect, useState, type FormEvent } from "react"

import { createIssue, getIssueTypes, type LookupItem, type Project } from "@/lib/api"

interface Props {
  projects: Project[]
  onClose: () => void
  onCreated: (key: string) => void
}

const field =
  "h-9 w-full rounded border border-[#8590A2] px-2 text-sm text-[#292A2E] focus:outline-none focus:ring-2 focus:ring-[#1868DB]"

export function CreateIssueDialog({ projects, onClose, onCreated }: Props) {
  const [projectId, setProjectId] = useState(projects[0]?.id ?? "")
  const [types, setTypes] = useState<LookupItem[]>([])
  const [typeId, setTypeId] = useState("")
  const [summary, setSummary] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    getIssueTypes()
      .then((t) => {
        setTypes(t)
        setTypeId(t.find((x) => x.name === "Task")?.id ?? t[0]?.id ?? "")
      })
      .catch(() => setTypes([]))
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose()
    document.addEventListener("keydown", onKey)
    return () => document.removeEventListener("keydown", onKey)
  }, [onClose])

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!summary.trim()) return setError("Summary is required.")
    if (!projectId) return setError("Choose a space first.")
    setBusy(true)
    setError(null)
    try {
      const issue = await createIssue(projectId, {
        summary: summary.trim(),
        ...(typeId ? { issue_type_id: typeId } : {}),
      })
      onCreated(issue.issue_key)
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-title"
        className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl"
      >
        <h2 id="create-title" className="mb-4 text-xl font-semibold text-[#292A2E]">Create issue</h2>
        {projects.length === 0 ? (
          <p className="mb-4 text-sm text-[#44546F]">Create a space before adding issues.</p>
        ) : (
          <div className="space-y-3">
            <label className="block text-xs font-semibold text-[#44546F]">
              Space
              <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className={`${field} mt-1 font-normal`}>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>{p.name} ({p.key})</option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-semibold text-[#44546F]">
              Issue type
              <select value={typeId} onChange={(e) => setTypeId(e.target.value)} className={`${field} mt-1 font-normal`}>
                {types.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-semibold text-[#44546F]">
              Summary
              <input
                autoFocus
                value={summary}
                maxLength={500}
                onChange={(e) => setSummary(e.target.value)}
                className={`${field} mt-1 font-normal`}
              />
            </label>
          </div>
        )}
        {error && <p role="alert" className="mt-3 text-sm text-[#AE2E24]">{error}</p>}
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-8 rounded px-3 text-sm hover:bg-[#091E420F]">Cancel</button>
          <button
            type="submit"
            disabled={busy || projects.length === 0}
            className="h-8 rounded bg-[#1868DB] px-3 text-sm font-semibold text-white hover:bg-[#1558BC] disabled:opacity-50"
          >
            {busy ? "Creating…" : "Create"}
          </button>
        </div>
      </form>
    </div>
  )
}
