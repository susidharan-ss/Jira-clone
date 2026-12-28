import { useEffect } from "react"

import NotFoundIllustration from "@/components/NotFoundIllustration"
import { navigate } from "@/lib/router"

const BUTTON =
  "h-[42px] rounded-[4px] border px-[18px] text-[16px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB] focus-visible:ring-offset-2"

/** Go to the previous history entry, or /home when the tab has none. */
function goBack() {
  if (window.history.length > 1) window.history.back()
  else navigate("/home")
}

export default function NotFoundPage() {
  useEffect(() => {
    const previous = document.title
    document.title = "Page not found – TaskFlow"
    return () => {
      document.title = previous
    }
  }, [])

  return (
    // The document itself does not scroll (see index.css), so this element does.
    <main className="h-full overflow-y-auto bg-white text-center text-[#172B4D]">
      <div className="flex min-h-full flex-col items-center justify-center px-4 py-8">
        <NotFoundIllustration className="h-auto w-full max-w-[472px]" />
        <p className="sr-only">404</p>
        <h1 className="mt-8 text-[28px] font-bold leading-tight text-[#172B4D] sm:text-[36px]">
          We couldn’t find this page
        </h1>
        <p className="mt-4 max-w-[500px] text-[16px] leading-[1.5] text-[#44546F] sm:text-[20px]">
          The page you are looking for might have been moved, deleted, or never existed.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-[18px]">
          <button
            type="button"
            onClick={() => navigate("/home")}
            className={`${BUTTON} border-[#0B5CD7] bg-[#0B5CD7] text-white hover:border-[#0F4A9E] hover:bg-[#0F4A9E]`}
          >
            Go to Dashboard
          </button>
          <button
            type="button"
            onClick={goBack}
            className={`${BUTTON} border-[#A5ADBA] bg-white text-[#344563] hover:bg-[#F4F5F7]`}
          >
            Go Back
          </button>
        </div>
      </div>
    </main>
  )
}
