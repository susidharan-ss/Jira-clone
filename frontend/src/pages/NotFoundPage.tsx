import {
  ArrowLeft,
  CircleQuestionMark,
  Compass,
  House,
  MessageSquareMore,
  Search,
} from "lucide-react"
import { useEffect } from "react"

import NotFoundFooter from "@/components/NotFoundFooter"
import NotFoundIllustration from "@/components/NotFoundIllustration"
import { navigate } from "@/lib/router"

const BUTTON =
  "inline-flex h-[42px] items-center gap-2 rounded-[8px] border px-[18px] text-[16px] font-semibold focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB] focus-visible:ring-offset-2"

// Filled icons: the white stroke draws the detail inside the blue shape.
const FILLED_ICON = { fill: "currentColor", stroke: "white" }

/** A card with a `to` is a button; one without has nowhere to go yet. */
const HELP_CARDS = [
  {
    icon: Search,
    iconProps: { strokeWidth: 3 },
    title: "Search for what you need",
    text: "Try using the search bar at the top.",
    to: "/home",
  },
  {
    icon: Compass,
    iconProps: FILLED_ICON,
    title: "Browse projects",
    text: "Find your project from the Projects menu.",
    to: "/home",
  },
  {
    icon: CircleQuestionMark,
    iconProps: FILLED_ICON,
    title: "Visit our help center",
    text: "Get help and learn more about ZenWork.",
  },
  {
    icon: MessageSquareMore,
    iconProps: FILLED_ICON,
    title: "Contact support",
    text: "We’re here to help.",
    to: "/support",
  },
]

const CARD = "flex h-full w-full items-start gap-3 rounded-[8px] border border-[#DCDFE4] px-3 py-4 text-left"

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
    <main className="flex h-full flex-col overflow-y-auto bg-white text-center text-[#172B4D]">
      <div className="flex shrink-0 grow flex-col items-center justify-center px-4 py-8">
        <NotFoundIllustration className="h-auto w-full max-w-[680px]" />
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
            <House size={20} aria-hidden="true" />
            Go to Dashboard
          </button>
          <button
            type="button"
            onClick={goBack}
            className={`${BUTTON} border-[#A5ADBA] bg-white text-[#344563] hover:bg-[#F4F5F7]`}
          >
            <ArrowLeft size={20} aria-hidden="true" />
            Go Back
          </button>
        </div>

        <section aria-labelledby="not-found-help" className="mt-8 w-full max-w-[1000px]">
          <div className="flex items-center gap-4">
            <span className="h-px flex-1 bg-[#DCDFE4]" />
            <h2 id="not-found-help" className="text-[16px] font-semibold">
              Need help?
            </h2>
            <span className="h-px flex-1 bg-[#DCDFE4]" />
          </div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {HELP_CARDS.map(({ icon: Icon, iconProps, title, text, to }) => {
              const content = (
                <>
                  <Icon size={28} className="shrink-0 text-[#0B5CD7]" aria-hidden="true" {...iconProps} />
                  <span>
                    <span className="block text-[14px] font-semibold leading-[1.4] text-[#172B4D]">{title}</span>
                    <span className="mt-1 block text-[14px] leading-[1.4] text-[#44546F]">{text}</span>
                  </span>
                </>
              )
              return (
                <li key={title}>
                  {to ? (
                    <button
                      type="button"
                      onClick={() => navigate(to)}
                      className={`${CARD} hover:bg-[#F4F5F7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB] focus-visible:ring-offset-2`}
                    >
                      {content}
                    </button>
                  ) : (
                    <div className={CARD}>{content}</div>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      </div>
      <NotFoundFooter />
    </main>
  )
}
