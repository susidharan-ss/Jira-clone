import { clearSession } from "@/lib/auth"
import { navigate } from "@/lib/router"

/** Temporary home screen until the real one exists. */
export default function WelcomePage() {
  function handleLogout() {
    clearSession()
    navigate("/login", { replace: true })
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#F4F5F7] text-[#172B4D]">
      <h1 className="text-3xl font-bold">Welcome to Zenwork</h1>
      <button
        type="button"
        onClick={handleLogout}
        className="h-10 rounded-[3px] bg-[#1868DB] px-6 text-sm font-bold text-white hover:bg-[#0C55BA] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB] focus-visible:ring-offset-2"
      >
        Log out
      </button>
    </main>
  )
}
