import {
  ChevronRight,
  Clock,
  ExternalLink,
  Filter,
  Grid2x2,
  LayoutGrid,
  List,
  MoreHorizontal,
  Plus,
  Rocket,
  Settings2,
  SquareUser,
  Star,
  Users,
  Workflow,
} from "lucide-react"

import type { IssueListItem, Project } from "@/lib/api"

interface Props {
  projects: Project[]
  recent: IssueListItem[]
  starred: IssueListItem[]
  onSelectTab: (tab: "recommended" | "viewed" | "starred") => void
  onOpenProject: (p: Project) => void
  onCreateProject: () => void
  notify: (message: string) => void
}

const row =
  "flex h-8 w-full items-center gap-2 rounded px-2 text-left text-sm text-[#292A2E] hover:bg-[#091E420F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB]"
const sectionLabel = "px-2 pb-1 pt-3 text-xs font-semibold text-[#44546F]"

function Try() {
  return <span className="ml-auto rounded bg-[#E9D8FD] px-1.5 text-xs font-medium text-[#5E4DB2]">Try</span>
}

export function Sidebar({
  projects, recent, starred, onSelectTab, onOpenProject, onCreateProject, notify,
}: Props) {
  const active = projects.filter((p) => !p.is_archived)
  const soon = (what: string) => () => notify(`${what} isn't available in TaskFlow yet.`)
  return (
    <nav aria-label="Primary" className="flex h-full w-80 flex-col border-r border-[#DCDFE4] bg-white">
      <div className="flex-1 overflow-y-auto px-3 py-3">
        <button
          type="button"
          onClick={() => onSelectTab("recommended")}
          className={`${row} bg-[#E9F2FF] font-medium text-[#1868DB]`}
          aria-current="page"
        >
          <SquareUser className="h-4 w-4" /> For you
        </button>
        <button type="button" className={row} onClick={() => onSelectTab("viewed")}>
          <Clock className="h-4 w-4" /> Recent
          <ChevronRight className="ml-auto h-4 w-4 text-[#626F86]" />
        </button>
        <button type="button" className={row} onClick={() => onSelectTab("starred")}>
          <Star className="h-4 w-4" /> Starred
          <ChevronRight className="ml-auto h-4 w-4 text-[#626F86]" />
        </button>
        <button type="button" className={row} onClick={soon("Apps")}>
          <LayoutGrid className="h-4 w-4" /> Apps
        </button>
        <div className={`${row} cursor-default`}>
          <Rocket className="h-4 w-4" /> Spaces
          <button type="button" aria-label="Create space" onClick={onCreateProject} className="ml-auto rounded p-1 hover:bg-[#091E420F]">
            <Plus className="h-4 w-4" />
          </button>
          <button type="button" aria-label="More space actions" onClick={soon("Space actions")} className="rounded p-1 hover:bg-[#091E420F]">
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </div>

        <p className={sectionLabel}>Recent</p>
        {active.length === 0 && <p className="px-2 py-1 text-sm text-[#626F86]">No spaces yet.</p>}
        {active.slice(0, 5).map((p) => (
          <button key={p.id} type="button" className={`${row} pl-4`} onClick={() => onOpenProject(p)}>
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-[#1868DB] text-[10px] font-bold text-white">
              {p.key.slice(0, 2)}
            </span>
            <span className="truncate">{p.name}</span>
          </button>
        ))}
        {active.length > 5 && (
          <button type="button" className={`${row} pl-4`} onClick={soon("The spaces directory")}>
            <List className="h-4 w-4" /> More spaces
            <ChevronRight className="ml-auto h-4 w-4 text-[#626F86]" />
          </button>
        )}
        {starred.length > 0 && <p className={sectionLabel}>Starred</p>}
        {starred.slice(0, 5).map((i) => (
          <button key={i.id} type="button" className={`${row} pl-4`} onClick={() => onSelectTab("starred")}>
            <Star className="h-4 w-4 fill-[#F5CD47] text-[#F5CD47]" />
            <span className="truncate">{i.issue_key} {i.summary}</span>
          </button>
        ))}
        {recent.length > 0 && <p className={sectionLabel}>Recently viewed</p>}
        {recent.slice(0, 5).map((i) => (
          <button key={i.id} type="button" className={`${row} pl-4`} onClick={() => onSelectTab("viewed")}>
            <Clock className="h-4 w-4 text-[#626F86]" />
            <span className="truncate">{i.issue_key} {i.summary}</span>
          </button>
        ))}

        <p className={sectionLabel}>Recommended</p>
        <button type="button" className={`${row} pl-4`} onClick={soon("Roadmaps")}>
          <Workflow className="h-4 w-4 text-[#5E4DB2]" /> Create a roadmap <Try />
        </button>
        <button type="button" className={row} onClick={soon("Filters")}>
          <Filter className="h-4 w-4" /> Filters
        </button>
        <button type="button" className={row} onClick={soon("Dashboards")}>
          <Grid2x2 className="h-4 w-4" /> Dashboards
        </button>
        <div className="h-4" />
        <button type="button" className={row} onClick={soon("Assets")}>
          <LayoutGrid className="h-4 w-4" /> Assets <Try />
        </button>
        <button type="button" className={row} onClick={soon("Teams")}>
          <Users className="h-4 w-4" /> Teams
          <ExternalLink className="ml-auto h-4 w-4 text-[#626F86]" />
        </button>
        <div className="h-3" />
        <button type="button" className={row} onClick={soon("Sidebar customisation")}>
          <Settings2 className="h-4 w-4" /> Customise sidebar
        </button>
      </div>
      <div className="border-t border-[#DCDFE4] p-3">
        <div className="rounded-lg bg-[#E9F2FF] p-4">
          <div className="flex items-center justify-between text-sm font-semibold text-[#292A2E]">
            Your team is using Docs
            <button type="button" aria-label="Dismiss" onClick={soon("Dismissing this card")} className="rounded p-1 hover:bg-[#091E420F]">
              <MoreHorizontal className="h-4 w-4" />
            </button>
          </div>
          <button type="button" onClick={soon("Joining a team")} className="mt-3 text-sm text-[#1868DB] hover:underline">
            Join your team
          </button>
        </div>
      </div>
    </nav>
  )
}
