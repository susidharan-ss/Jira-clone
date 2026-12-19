import { Bell, FolderKanban, Home, LayoutDashboard, ListTodo, Settings } from "lucide-react"

const navItems = [
  { icon: Home, label: "Home" },
  { icon: LayoutDashboard, label: "Board" },
  { icon: ListTodo, label: "Issues" },
  { icon: FolderKanban, label: "Projects" },
  { icon: Settings, label: "Settings" },
]

/**
 * Jira-style shell: the viewport never scrolls. Sidebar and top bar are fixed;
 * only the centre <main> scrolls vertically.
 */
export default function HomePage() {
  return (
    <div className="fixed inset-0 flex flex-col overflow-hidden bg-white text-left font-sans text-[#172B4D]">
      <header className="flex h-12 shrink-0 items-center justify-between border-b border-[#DFE1E6] px-4">
        <span className="text-base font-bold text-[#1868DB]">TaskFlow</span>
        <div className="flex items-center gap-3">
          <Bell className="h-4 w-4 text-[#5E6C84]" aria-hidden="true" />
          <a
            href="#/login"
            className="rounded-[3px] px-3 py-1.5 text-sm font-medium text-[#172B4D] hover:bg-[#F4F5F7]"
          >
            Log in
          </a>
          <a
            href="#/signup"
            className="rounded-[3px] bg-[#1868DB] px-3 py-1.5 text-sm font-bold text-white hover:bg-[#0C55BA]"
          >
            Sign Up
          </a>
        </div>
      </header>
      <div className="flex min-h-0 flex-1">
        <nav aria-label="Primary" className="flex w-14 shrink-0 flex-col items-center gap-2 border-r border-[#DFE1E6] bg-[#F7F8F9] py-3">
          {navItems.map(({ icon: Icon, label }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              className="flex h-10 w-10 items-center justify-center rounded-[3px] text-[#5E6C84] hover:bg-[#EBECF0]"
            >
              <Icon className="h-5 w-5" />
            </button>
          ))}
        </nav>
        <main className="min-h-0 flex-1 overflow-y-auto p-8">
          <h1 className="mb-4 text-2xl font-semibold tracking-normal">Welcome to TaskFlow</h1>
          <p className="mb-6 max-w-xl text-sm leading-6">
            Plan, track and ship work with your team.
          </p>
          <a
            href="#/signup"
            className="inline-block rounded-[3px] bg-[#1868DB] px-4 py-2 text-sm font-bold text-white hover:bg-[#0C55BA]"
          >
            Sign Up
          </a>
        </main>
      </div>
    </div>
  )
}
