import { useEffect, useRef, useState, type FormEvent } from "react"
import {
  Banknote,
  Bookmark,
  Bug,
  Calendar,
  ChevronDown,
  ChevronUp,
  ChevronsDown,
  ChevronsUp,
  Equal,
  ListTree,
  MessageSquareShare,
  SquareCheck,
  Tag,
  User,
  X,
  Zap,
} from "lucide-react"

import { Avatar } from "@/components/layout/Avatar"
import { avatarColor } from "@/components/layout/util"
import { Button } from "@/components/ui/button"
import { Picker } from "@/components/ui/picker"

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

// Sizes are in px: the root font size is 18px on wide screens, which would scale rem classes.
const chip =
  "h-[32px] gap-[6px] rounded-[6px] px-[6px] text-[14px] font-medium text-[#505258] hover:bg-[#091E420F] hover:text-[#292A2E] focus-visible:ring-[#1868DB] focus-visible:ring-offset-0"
const pill =
  "h-[24px] gap-[8px] rounded-[6px] border border-[#DDDEE1] bg-white px-[11px] text-[14px] font-normal leading-[20px] text-[#292A2E] hover:bg-[#F0F1F2] hover:text-[#292A2E] focus-visible:ring-[#1868DB] focus-visible:ring-offset-0"
// Controls with no behaviour yet: not faded, and still able to show their tooltip.
const soon = "disabled:pointer-events-auto disabled:opacity-100"
const iconButton =
  "h-[32px] w-[32px] shrink-0 rounded-[6px] p-0 text-[#505258] hover:bg-[#091E420F] focus-visible:ring-[#1868DB] focus-visible:ring-offset-0"
const small = "h-[16px] w-[16px] shrink-0"

const typeIcons: Record<string, [typeof Bug, string]> = {
  Task: [SquareCheck, "#1868DB"],
  Bug: [Bug, "#C9372C"],
  Story: [Bookmark, "#5B7F24"],
  Epic: [Zap, "#AF59E1"],
  "Sub-task": [ListTree, "#1868DB"],
  Improvement: [ChevronsUp, "#5B7F24"],
  Feature: [Banknote, "#5B7F24"],
}

const priorityIcons: Record<string, [typeof Bug, string]> = {
  Highest: [ChevronsUp, "#C9372C"],
  High: [ChevronUp, "#C9372C"],
  Medium: [Equal, "#E06C00"],
  Low: [ChevronDown, "#1868DB"],
  Lowest: [ChevronsDown, "#1868DB"],
}

function lookupIcon([Icon, color]: [typeof Bug, string]) {
  return <Icon aria-hidden="true" className={small} style={{ color }} />
}

const automaticIcon = (
  <span aria-hidden="true" className="flex h-[16px] w-[16px] shrink-0 items-end justify-center overflow-hidden rounded-full bg-[#6B6E76]">
    <User className="h-[13px] w-[13px] fill-white text-white" />
  </span>
)

function spaceIcon(key: string) {
  return (
    <span
      aria-hidden="true"
      className="tf-keep flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-[3px] text-[10px] font-bold leading-none text-white"
      style={{ backgroundColor: avatarColor(key) }}
    >
      {key.charAt(0)}
    </span>
  )
}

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

  const space = projects.find((p) => p.id === projectId)

  return (
    <div className="fixed inset-0 z-40 flex items-start justify-center bg-[#050C1F]/45 px-4 pb-4 pt-[60px] [.tf-dark_&]:bg-white/50">
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-label="Create work item"
        className="flex max-h-full w-full max-w-[800px] flex-col rounded-[12px] bg-white text-left tracking-normal shadow-xl"
      >
        <div className="flex shrink-0 items-center gap-[4px] pl-[26px] pr-[24px] pt-[19px]">
          <div className="flex min-w-0 flex-1 items-center gap-[9px]">
            <Picker
              label="Space"
              value={projectId}
              disabled={projects.length === 0}
              text={space?.key ?? "No space"}
              icon={space && spaceIcon(space.key)}
              options={projects.map((p) => ({ value: p.id, label: `${p.name} (${p.key})`, icon: spaceIcon(p.key) }))}
              onChange={(id) => {
                if (id === projectId) return
                setProjectId(id)
                setAssigneeId("")
                setMembers([])
              }}
              className={chip}
            />
            <span aria-hidden="true" className="h-[16px] w-px shrink-0 bg-[#DDDEE1]" />
            <Picker
              label="Issue type"
              value={typeId}
              options={types.map((t) => ({ value: t.id, label: t.name, icon: lookupIcon(typeIcons[t.name] ?? typeIcons.Task) }))}
              onChange={setTypeId}
              className={chip}
            />
          </div>
          <Button type="button" variant="ghost" disabled aria-label="Minimise" title="Coming soon" className={`${iconButton} ${soon}`}>
            <span aria-hidden="true" className="h-[8px] w-[16px] rounded-[2px] border-[1.5px] border-current" />
          </Button>
          <Button type="button" variant="ghost" onClick={close} aria-label="Close" className={iconButton}>
            <X className={small} />
          </Button>
        </div>

        <div className="min-h-0 overflow-y-auto px-[32px] pt-[19px]">
          <input
            ref={summaryRef}
            autoFocus
            aria-label="Summary"
            placeholder="Add work item summary"
            value={summary}
            maxLength={500}
            readOnly={busy}
            onChange={(e) => setSummary(e.target.value)}
            className="block h-[28px] w-full bg-transparent p-0 text-[20px] font-normal leading-[28px] text-[#292A2E] placeholder:text-[#6B6E76] focus:outline-none"
          />
          {projects.length === 0 && (
            <p className="mt-[4px] text-[12px] text-[#AE2E24]">You need a space before you can create work items.</p>
          )}
          <textarea
            aria-label="Description"
            placeholder="Add a description or type / for actions"
            value={description}
            readOnly={busy}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-[27px] block h-[186px] w-full resize-none bg-transparent p-0 text-[14px] leading-[20px] text-[#292A2E] placeholder:text-[#6B6E76] focus:outline-none"
          />
        </div>

        {/* Outside the scrolling area so the menus are not clipped. */}
        <div className="flex shrink-0 flex-wrap gap-[4px] px-[32px] pb-[10px] pt-[11px]">
          <Picker
            label="Assignee"
            side="top"
            value={assigneeId}
            icon={assigneeId ? undefined : automaticIcon}
            options={[
              { value: "", label: "Automatic", icon: automaticIcon },
              ...members.map((m) => ({
                value: m.user_id,
                label: m.user_username,
                icon: <Avatar name={m.user_username} size={16} />,
              })),
            ]}
            onChange={setAssigneeId}
            className={pill}
          />
          <Button type="button" variant="ghost" disabled title="Coming soon" className={`${pill} ${soon}`}>
            <Zap aria-hidden="true" className="h-[12px] w-[12px] shrink-0 text-[#505258]" />
            Parent
          </Button>
          <Picker
            label="Priority"
            side="top"
            value={priorityId}
            options={[
              { value: "", label: "None" },
              ...priorities.map((p) => ({
                value: p.id,
                label: p.name,
                icon: lookupIcon(priorityIcons[p.name] ?? [Equal, "#6B6E76"]),
              })),
            ]}
            onChange={setPriorityId}
            className={pill}
          />
          <Button type="button" variant="ghost" disabled title="Coming soon" className={`${pill} ${soon}`}>
            <Tag aria-hidden="true" className="h-[12px] w-[12px] shrink-0 text-[#505258]" />
            Labels
          </Button>
          <div className="relative flex items-center gap-[4px]">
            <Button type="button" variant="ghost" onClick={openDatePicker} className={pill}>
              <Calendar aria-hidden="true" className="h-[12px] w-[12px] shrink-0 text-[#505258]" />
              {dueDate
                ? new Date(`${dueDate}T00:00:00`).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
                : "Due date"}
            </Button>
            {dueDate && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => setDueDate("")}
                aria-label="Clear due date"
                className="h-[24px] w-[24px] rounded-full p-0 text-[#505258] hover:bg-[#091E420F] focus-visible:ring-[#1868DB] focus-visible:ring-offset-0"
              >
                <X className="h-[12px] w-[12px]" />
              </Button>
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

        {error && <p role="alert" className="shrink-0 px-[32px] pb-[10px] text-[14px] text-[#AE2E24]">{error}</p>}

        <div className="flex min-h-[57px] shrink-0 flex-wrap items-center gap-[16px] border-t border-[#DDDEE1] py-[12px] pl-[24px] pr-[24px]">
          <Button type="button" variant="ghost" disabled aria-label="Give feedback" title="Coming soon" className={`${iconButton} ${soon}`}>
            <MessageSquareShare aria-hidden="true" className={small} />
          </Button>
          <span role="status" className="text-[14px] text-[#505258]">{createdKey && `Created ${createdKey}`}</span>
          <label className="ml-auto flex items-center gap-[9px] text-[14px] leading-[20px] text-[#292A2E]">
            <input
              type="checkbox"
              checked={createAnother}
              onChange={(e) => setCreateAnother(e.target.checked)}
              className="m-0 h-[14px] w-[14px] accent-[#1868DB]"
            />
            Create another
          </label>
          <Button
            type="submit"
            disabled={!canCreate}
            className="h-[32px] rounded-[6px] bg-[#1868DB] px-[12px] text-[14px] font-medium text-white hover:bg-[#1558BC] focus-visible:ring-[#1868DB]"
          >
            {busy ? "Creating…" : "Create"}
          </Button>
        </div>
      </form>
    </div>
  )
}
