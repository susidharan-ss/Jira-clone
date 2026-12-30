import { Clock, Ellipsis, Image, MessageCircleMore, Mic, Paperclip, Phone, Search, Send, Smile, Video } from "lucide-react"
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react"

import { BotAvatar, MayaAvatar, SupportCenterMascot } from "@/components/SupportChatArt"
import SupportFooter from "@/components/SupportFooter"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

// The opening conversation is sample data from the design. There is no chat service yet: sent messages are
// only kept on this screen until it is left, nobody answers them, and the other controls are static.
const TOPICS = ["Account settings", "Billing", "Project boards", "Integrations"]

const HEADER_ACTIONS = [
  { label: "Video call", icon: <Video size={16} fill="currentColor" aria-hidden="true" /> },
  { label: "Call", icon: <Phone size={15} fill="currentColor" aria-hidden="true" /> },
  { label: "Search chat", icon: <Search size={16} aria-hidden="true" /> },
]

const COMPOSER_ACTIONS = [
  { label: "Attach a file", icon: Paperclip },
  { label: "Add an emoji", icon: Smile },
  { label: "Add an image", icon: Image },
  { label: "Record a voice message", icon: Mic },
]

const CARD = "rounded-[9px] border border-[#DCDFE4] bg-white"
const HEADING = "m-0 text-[13.5px] font-semibold leading-[20px] tracking-normal text-[#0A1B45]"
const HEADER_BUTTON =
  "h-[29px] gap-[6px] rounded-[5px] border border-[#C7CDD8] bg-white px-[8px] text-[13px] font-medium text-[#172B4D]"
const PRIMARY_BUTTON = "h-[29px] rounded-[5px] bg-[#0552CC] text-[13px] font-semibold text-white hover:bg-[#0747A6]"
const BUBBLE = "rounded-[10px] px-[10px] py-[7px] text-[13px] leading-[17px]"

/** A message from the support side, with the sender's avatar beside the bottom of the bubble. */
function Incoming({ avatar, meta, className, children }: { avatar: ReactNode; meta?: string; className?: string; children: ReactNode }) {
  return (
    <li className="flex items-end gap-[10px]">
      <span className="mb-[3px] flex w-[26px] shrink-0 justify-center">{avatar}</span>
      <div className="min-w-0">
        {meta && <p className="mb-[3px] text-[11px] leading-[15px] text-[#5E6C84]">{meta}</p>}
        <div className={cn(BUBBLE, "w-fit max-w-[573px] bg-[#EBF2FD]", className)}>{children}</div>
      </div>
    </li>
  )
}

/** A message from the signed-in user. */
function Outgoing({ children }: { children: ReactNode }) {
  return (
    <li className={cn(BUBBLE, "max-w-[584px] self-end bg-[#0552CC] text-white [overflow-wrap:anywhere]")}>
      <span className="sr-only">You: </span>
      {children}
    </li>
  )
}

export default function SupportChatPage() {
  useEffect(() => {
    const previous = document.title
    document.title = "Live Support – TaskFlow"
    return () => {
      document.title = previous
    }
  }, [])

  const [draft, setDraft] = useState("")
  const [sent, setSent] = useState<string[]>([])
  const conversation = useRef<HTMLDivElement>(null)

  // Keep the newest message in view. Only the conversation scrolls, so the composer stays where it is.
  useEffect(() => {
    const box = conversation.current
    if (box && sent.length) box.scrollTop = box.scrollHeight
  }, [sent])

  function send(event: FormEvent) {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    setSent((messages) => [...messages, text])
    setDraft("")
  }

  return (
    // The document itself does not scroll (see index.css), so this element does.
    <main className="flex h-full flex-col overflow-y-auto bg-[#F8FAFD] text-left tracking-normal text-[#172B4D]">
      {/* Beside each other, the cards take the height left above the footer, so a long conversation scrolls inside. */}
      <div className="flex w-full shrink-0 grow flex-col gap-[18px] px-[16px] pb-[13px] pt-[26px] sm:px-[32px] md:min-h-[640px] md:basis-0 md:flex-row">
        <aside aria-labelledby="support-center" className={cn(CARD, "shrink-0 px-[13px] pb-[16px] pt-[15px] md:w-[212px]")}>
          <h1 id="support-center" className="m-0 border-b border-[#DCDFE4] pb-[13px] text-[18px] font-semibold leading-[26px] tracking-normal text-[#0A1B45]">
            Support Center
          </h1>

          <h2 className={cn(HEADING, "mt-[11px]")}>Active Conversation</h2>
          <div className="mt-[7px] flex items-center gap-[7px] rounded-[6px] bg-[#E6F0FE] px-[8px] py-[6px]">
            <span className="relative">
              <MayaAvatar className="size-[29px]" />
              <span className="absolute -right-[1px] bottom-0 size-[8px] rounded-full border border-white bg-[#22A06B]" />
            </span>
            <div>
              <p className="text-[13px] font-semibold leading-[18px] text-[#0A1B45]">Chat with Support</p>
              <p className="flex items-center gap-[4px] text-[12px] leading-[16px] text-[#44546F]">
                <span className="size-[7px] rounded-full bg-[#22A06B]" aria-hidden="true" />
                Online
              </p>
            </div>
          </div>

          <h2 className={cn(HEADING, "mt-[13px] border-t border-[#DCDFE4] pt-[13px]")}>Helpful Quick Links / Topics</h2>
          <div className="mt-[11px] flex gap-[8px] text-[13px] leading-[21px]">
            <MessageCircleMore size={16} fill="#626F86" stroke="white" className="mt-[2px] shrink-0" aria-hidden="true" />
            <div>
              <h3 className="m-0 text-[13px] font-semibold leading-[21px] tracking-normal text-[#0A1B45]">Common topics:</h3>
              <ul className="m-0 list-none p-0">
                {TOPICS.map((topic) => (
                  <li key={topic}>{topic}</li>
                ))}
              </ul>
            </div>
          </div>

          <SupportCenterMascot className="mx-auto mt-[17px] h-auto w-full max-w-[152px]" />

          <div className="mt-[12px] flex gap-[8px] text-[13px] leading-[19px]">
            <Clock size={16} fill="#626F86" stroke="white" className="mt-[2px] shrink-0" aria-hidden="true" />
            <p>
              <span className="block font-semibold text-[#0A1B45]">Expected wait:</span>
              &lt; 2 mins
            </p>
          </div>
          <div className="mt-[11px] flex gap-[8px] text-[13px] leading-[19px]">
            <Phone size={15} fill="#626F86" stroke="#626F86" className="mt-[2px] shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold text-[#0A1B45]">Need to call?</p>
              <button type="button" className="p-0 text-[#0552CC] hover:underline">
                View phone numbers
              </button>
            </div>
          </div>
        </aside>

        <section aria-labelledby="support-chat" className={cn(CARD, "flex h-[568px] min-w-0 flex-col md:h-auto md:flex-1")}>
          <header className="flex min-h-[66px] flex-wrap items-center gap-[12px] border-b border-[#DCDFE4] px-[18px] py-[10px]">
            <div className="relative flex shrink-0 items-center">
              <MayaAvatar className="size-[34px]" />
              <BotAvatar className="size-[31px]" />
              <span className="absolute bottom-0 right-0 size-[10px] rounded-full border-2 border-white bg-[#22A06B]" />
            </div>
            <div>
              <h2 id="support-chat" className="m-0 text-[15px] font-semibold leading-[20px] tracking-normal text-[#0A1B45]">
                Live Support • Maya &amp; Zenwork Assistant
              </h2>
              <p className="text-[12px] leading-[18px] text-[#44546F]">Typically replies in 1 minute</p>
            </div>
            <div className="ml-auto flex flex-wrap items-center gap-[8px]">
              {HEADER_ACTIONS.map(({ label, icon }) => (
                <Button key={label} type="button" variant="ghost" className={HEADER_BUTTON}>
                  {icon}
                  {label}
                </Button>
              ))}
              <Button type="button" variant="ghost" className={HEADER_BUTTON} aria-label="More options">
                <Ellipsis size={16} aria-hidden="true" />
              </Button>
            </div>
          </header>

          <div ref={conversation} className="min-h-0 flex-1 overflow-y-auto px-[18px] pt-[12px]">
            <div className="flex items-center gap-[10px] text-[12px] leading-[18px] text-[#44546F]">
              <span className="h-px flex-1 bg-[#DCDFE4]" />
              Today
              <span className="h-px flex-1 bg-[#DCDFE4]" />
            </div>

            <ol aria-label="Conversation" aria-live="polite" className="m-0 mt-[11px] flex list-none flex-col gap-[14px] p-0">
              <Incoming avatar={<BotAvatar className="size-[22px]" />} meta="Zenwork Assistant • 10:42 AM">
                Hello! Welcome to Zenwork Support. How can we help you today?
              </Incoming>
              <Outgoing>
                Hi! I’m having trouble connecting our team’s project board to the new Slack integration. It keeps saying
                ‘Authentication failed’.
              </Outgoing>
              <Incoming avatar={<MayaAvatar className="size-[28px]" />} meta="Maya • 10:44 AM">
                <p>Hi! I can definitely help you with that Slack authentication error. Let’s get that resolved for you.</p>
                <p className="mt-[17px]">
                  Sometimes this happens if the Slack workspace admin permissions aren’t fully authorized yet. Could you check
                  if you have admin access on Slack, or should we verify the connection together?
                </p>
              </Incoming>
              <Outgoing>I am the Slack workspace admin, yes. Let’s verify it together.</Outgoing>
              <Incoming avatar={<MayaAvatar className="size-[28px]" />} className="pb-[10px]">
                <p>
                  Great! Let’s check the integration settings. I’ve sent a quick verification link to your Zenwork admin
                  console, or you can click below:
                </p>
                <Button type="button" className={cn(PRIMARY_BUTTON, "mt-[5px] px-[11px]")}>
                  Verify Slack Connection
                </Button>
              </Incoming>
              {sent.map((text, i) => (
                <Outgoing key={i}>{text}</Outgoing>
              ))}
            </ol>

            <p className="mt-[3px] flex items-center gap-[6px] pb-[3px] pl-[38px] text-[11.5px] leading-[18px] text-[#5E6C84]">
              <span className="flex gap-[2px]" aria-hidden="true">
                <span className="size-[5px] rounded-full bg-[#0552CC]" />
                <span className="size-[5px] rounded-full bg-[#5599F5]" />
                <span className="size-[5px] rounded-full bg-[#A9C6F8]" />
              </span>
              Maya is typing...
            </p>
          </div>

          <form onSubmit={send} className="border-t border-[#DCDFE4] px-[18px] pb-[13px] pt-[11px]">
            <div className="flex min-h-[44px] items-center gap-[5px] rounded-[7px] border border-[#C7CDD8] pl-[9px] pr-[6px] focus-within:border-[#1868DB]">
              <input
                type="text"
                aria-label="Message"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                autoComplete="off"
                placeholder="Type your message here..."
                className="h-[30px] min-w-0 flex-1 bg-white text-[13px] text-[#172B4D] outline-none placeholder:text-[#626F86]"
              />
              {COMPOSER_ACTIONS.map(({ label, icon: Icon }) => (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  className="flex size-[24px] shrink-0 items-center justify-center rounded-[4px] p-0 text-[#44546F] hover:bg-[#F1F2F4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB]"
                >
                  <Icon size={17} aria-hidden="true" />
                </button>
              ))}
              <Button type="submit" className={cn(PRIMARY_BUTTON, "ml-[5px] shrink-0 gap-[6px] px-[10px]")}>
                <Send size={15} fill="currentColor" aria-hidden="true" />
                Send
              </Button>
            </div>
          </form>
        </section>
      </div>
      <SupportFooter />
    </main>
  )
}
