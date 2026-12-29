import { PhoneCall, Search } from "lucide-react"
import { useEffect, type ReactNode } from "react"

import SupportFooter from "@/components/SupportFooter"
import SupportIllustration from "@/components/SupportIllustration"
import { Link, type RoutePath } from "@/lib/router"

function Icon({ className, children }: { className: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 32 32" className={`shrink-0 text-[#0552CC] ${className}`} aria-hidden="true" focusable="false">
      {children}
    </svg>
  )
}

/** Open envelope with a letter. */
function MailIcon({ className }: { className: string }) {
  return (
    <Icon className={className}>
      <path d="M1 12L16 1l15 11v19H1z" fill="currentColor" />
      <path d="M6 6h20v12l-10 7-10-7z" fill="#E1EDFF" />
      <path d="M10 11h12M10 15h12" stroke="#5C93EE" strokeWidth="2" />
      <path d="M1 13l15 11 15-11v18H1z" fill="currentColor" />
    </Icon>
  )
}

/** Two overlapping speech bubbles. */
function ChatIcon({ className }: { className: string }) {
  return (
    <Icon className={className}>
      <path d="M22 11c6 0 10 4 10 9 0 3-1 5-3 7l2 5-7-3c-6 1-12-3-12-9z" fill="#7BA7F2" />
      <path d="M12 1c7 0 12 4.500 12 10.500S19 22 12 22c-2 0-3 0-5-1l-6 3 2-6c-2-2-3-4-3-6.500C0 5.500 5 1 12 1z" fill="currentColor" />
      <path d="M6 12h.1M12 12h.1M18 12h.1" stroke="white" strokeWidth="3.5" strokeLinecap="round" />
    </Icon>
  )
}

/** Open book. */
function BookIcon({ className }: { className: string }) {
  return (
    <Icon className={className}>
      <path d="M1 4c6-2 11-1 14 2v22c-3-3-8-4-14-2zM31 4c-6-2-11-1-14 2v22c3-3 8-4 14-2z" fill="currentColor" />
      <path d="M5 10q4-1 7 1M5 15q4-1 7 1M20 11q3-2 7-1M20 16q3-2 7-1" fill="none" stroke="white" strokeWidth="1.5" />
    </Icon>
  )
}

// Cards without an `href` are static: there is no support service to open yet.
const CONTACT_CARDS = [
  {
    icon: <MailIcon className="size-[43px]" />,
    eyebrow: "Send us a message",
    title: "Submit a Support Ticket",
    action: "Open Support Ticket",
  },
  {
    icon: <ChatIcon className="size-[43px]" />,
    eyebrow: "Chat with an expert",
    title: "Start Live Chat",
    action: "Start Chat",
    href: "/support/live-chat" as RoutePath,
  },
]

const ACTION_CLASS =
  "mt-[10px] h-[36px] rounded-[5px] bg-[#0552CC] px-[13px] text-[15px] font-semibold text-white hover:bg-[#0747A6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB] focus-visible:ring-offset-2"

const HELP_CARDS = [
  {
    icon: <Search size={32} strokeWidth={3.5} className="shrink-0 text-[#0552CC]" aria-hidden="true" />,
    title: "Search Help Center",
    text: "Find articles and guides.",
  },
  {
    icon: <BookIcon className="size-[32px]" />,
    title: "Documentation",
    text: "Read step-by-step tutorials.",
  },
  {
    icon: <ChatIcon className="size-[32px]" />,
    title: "Community Forum",
    text: "Ask fellow users.",
  },
  {
    icon: <PhoneCall size={31} strokeWidth={2.75} className="shrink-0 text-[#0552CC]" aria-hidden="true" />,
    title: "Request a Callback",
    text: "For urgent enterprise plans.",
  },
]

export default function SupportPage() {
  useEffect(() => {
    const previous = document.title
    document.title = "Contact Support – TaskFlow"
    return () => {
      document.title = previous
    }
  }, [])

  return (
    // The document itself does not scroll (see index.css), so this element does.
    <main className="flex h-full flex-col overflow-y-auto bg-white text-center tracking-normal text-[#172B4D]">
      <div className="flex shrink-0 grow flex-col items-center px-[16px] pb-[14px] pt-[38px]">
        <SupportIllustration className="h-auto w-full max-w-[798px]" />

        <h1 className="m-0 mt-[19px] text-[30px] font-bold leading-[52px] tracking-normal text-[#061B4F] sm:text-[44px]">
          How can we help you?
        </h1>
        <p className="mt-[13px] text-[18px] leading-[32px] text-[#344563] sm:text-[23px]">
          Get in touch with our support team. We usually respond within an hour.
        </p>

        <ul className="m-0 mt-[16px] grid w-full max-w-[787px] list-none gap-[21px] p-0 text-left md:grid-cols-2">
          {CONTACT_CARDS.map(({ icon, eyebrow, title, action, href }) => (
            <li key={title} className="flex min-h-[129px] gap-[20px] rounded-[9px] border border-[#D5DAE3] px-[20px] pb-[14px] pt-[15px]">
              <span className="mt-[4px]">{icon}</span>
              <div>
                <p className="text-[15px] leading-[20px] text-[#44546F]">{eyebrow}</p>
                <h2 className="m-0 mt-[4px] text-[20px] font-bold leading-[28px] tracking-normal text-[#061B4F]">{title}</h2>
                {href ? (
                  <Link href={href} className={`${ACTION_CLASS} inline-flex items-center no-underline`}>
                    {action}
                  </Link>
                ) : (
                  <button type="button" className={ACTION_CLASS}>
                    {action}
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>

        <section aria-labelledby="support-help" className="mt-[16px] w-full max-w-[1197px]">
          <div className="flex items-center gap-[20px]">
            <span className="h-px flex-1 bg-[#C7CDD8]" />
            <h2 id="support-help" className="m-0 text-[19px] font-semibold leading-[24px] tracking-normal text-[#061B4F]">
              Need help?
            </h2>
            <span className="h-px flex-1 bg-[#C7CDD8]" />
          </div>
          <ul className="m-0 mt-[8px] grid list-none gap-[16px] p-0 text-left sm:grid-cols-2 lg:grid-cols-4">
            {HELP_CARDS.map(({ icon, title, text }) => (
              <li key={title} className="flex min-h-[86px] items-start gap-[22px] rounded-[9px] border border-[#D5DAE3] pb-[12px] pl-[22px] pr-[8px] pt-[15px]">
                <span className="flex w-[32px] shrink-0 justify-center">{icon}</span>
                <div>
                  <h3 className="m-0 text-[16px] font-bold leading-[24px] tracking-normal text-[#061B4F]">{title}</h3>
                  <p className="mt-[9px] text-[15px] leading-[22px] text-[#344563]">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <SupportFooter />
    </main>
  )
}
