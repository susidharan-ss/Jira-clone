import { useEffect } from "react"

import { navigate } from "@/lib/router"

export default function NotFoundPage() {
  useEffect(() => {
    const previous = document.title
    document.title = "Page not found – TaskFlow"
    return () => {
      document.title = previous
    }
  }, [])

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-white px-4 text-center text-[#172B4D]">
      <p className="text-8xl font-bold">404</p>
      <h1 className="mt-4 text-xl font-bold text-[#172B4D]">Page not found</h1>
      <button
        type="button"
        onClick={() => navigate("/home")}
        className="mt-6 h-10 rounded-[3px] bg-[#1558BC] px-4 text-sm font-bold text-white hover:bg-[#0F4A9E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB] focus-visible:ring-offset-2"
      >
        Go to home
      </button>
    </main>
  )
}
