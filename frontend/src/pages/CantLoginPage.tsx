import { useEffect, useState, type FormEvent } from "react"
import { ExternalLink } from "lucide-react"

import { AlertBanner } from "@/components/auth/AlertBanner"
import { ZenWorkLogo } from "@/components/auth/ZenWorkLogo"
import { AuthLayout } from "@/components/auth/AuthLayout"
import { RecoveryError, requestPasswordRecovery } from "@/lib/api"
import { Link } from "@/lib/router"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const linkCls =
  "text-[#1868DB] underline hover:text-[#0C4FB3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB]"
const extLinkCls = `${linkCls} inline-flex items-center gap-0.5`

function ExternalLinkIcon() {
  return <ExternalLink className="h-3 w-3" aria-label="(opens in a new tab)" />
}

function validateEmail(value: string) {
  if (!value) return "Enter your email"
  if (value.length > 254 || !EMAIL_RE.test(value)) return "Enter a valid email address"
  return ""
}

export default function CantLoginPage() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const [serverError, setServerError] = useState("")
  const [loading, setLoading] = useState(false)
  const [sentTo, setSentTo] = useState("")

  useEffect(() => {
    const previous = document.title
    document.title = "Can't log in – TaskFlow"
    return () => {
      document.title = previous
    }
  }, [])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (loading) return
    setServerError("")
    const value = email.trim()
    const message = validateEmail(value)
    setError(message)
    if (message) return

    setLoading(true)
    try {
      await requestPasswordRecovery(value)
      setSentTo(value)
    } catch (err) {
      setServerError(
        err instanceof RecoveryError
          ? err.message
          : "Something went wrong while sending the recovery link. Please try again later."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout heading="Can't log in?" centered>
      {sentTo ? (
        <div role="status" className="text-sm">
          <p className="font-bold">Check your email</p>
          <p className="mt-2">
            If an account exists for <span className="break-all font-bold">{sentTo}</span>, we've
            sent a recovery link.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="text-sm">
          {serverError && <AlertBanner>{serverError}</AlertBanner>}

          <label htmlFor="email" className="mb-1 block text-xs font-bold text-[#172B4D]">
            We'll send a recovery link to
          </label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            autoFocus
            maxLength={254}
            placeholder="Enter email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              setServerError("")
            }}
            aria-invalid={!!error}
            aria-describedby={error ? "email-error" : undefined}
            className={`h-10 w-full rounded-[3px] border-2 bg-white px-2 text-sm text-[#172B4D] placeholder:text-[#6B778C] outline-none focus:bg-white focus:ring-2 focus:ring-[#1868DB]/40 ${
              error ? "border-[#DE350B]" : "border-[#1868DB]"
            }`}
          />
          {error && (
            <p id="email-error" className="mt-1 text-xs text-[#DE350B]">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            aria-busy={loading}
            className="mt-2 h-10 w-full rounded-[3px] bg-[#1558BC] text-sm font-bold text-white hover:bg-[#0F4A9E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {loading ? "Sending…" : "Send recovery link"}
          </button>
        </form>
      )}

      <p className="mt-6 text-center text-sm">
        <Link href="/login" className={linkCls}>
          Return to log in
        </Link>
      </p>

      <hr className="my-6 border-[#DFE1E6]" />
      <footer className="text-center text-xs text-[#172B4D]">
        <ZenWorkLogo size="sm" textColor="#5E6C84" className="mb-3" />
        <p>
          <a
            href="https://www.atlassian.com/software"
            target="_blank"
            rel="noopener noreferrer"
            className={extLinkCls}
          >
            One account
            <ExternalLinkIcon />
          </a>{" "}
          for Jira, Confluence, Trello and more.
        </p>
        <p className="mt-3 flex items-center justify-center gap-2">
          <a
            href="https://support.atlassian.com/atlassian-account/docs/log-in-to-your-atlassian-account/"
            target="_blank"
            rel="noopener noreferrer"
            className={extLinkCls}
          >
            Login help
            <ExternalLinkIcon />
          </a>
          <span aria-hidden="true">&bull;</span>
          <a
            href="https://support.atlassian.com/contact/"
            target="_blank"
            rel="noopener noreferrer"
            className={extLinkCls}
          >
            Contact Support
            <ExternalLinkIcon />
          </a>
        </p>
      </footer>
    </AuthLayout>
  )
}
