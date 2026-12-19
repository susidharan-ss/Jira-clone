import { useState, type FormEvent, type ReactNode } from "react"
import { ExternalLink, TriangleAlert } from "lucide-react"

import { AtlassianLogo } from "@/components/auth/AtlassianLogo"
import {
  LeftIllustration,
  RightIllustration,
} from "@/components/auth/LoginIllustrations"
import {
  AppleIcon,
  GoogleIcon,
  MicrosoftIcon,
  SlackIcon,
} from "@/components/auth/SocialIcons"
import { SignupError, signup } from "@/lib/api"

const inputCls =
  "h-10 w-full rounded-[3px] border bg-white px-2 text-sm text-[#172B4D] placeholder:text-[#6B778C] outline-none focus:border-[#1868DB] focus:ring-2 focus:ring-[#1868DB]/40"

const linkCls =
  "text-[#1868DB] underline hover:text-[#0C4FB3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB]"

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PASSWORD_HINT = "At least 10 characters, with letters and digits. Avoid common passwords."

function validate(email: string, password: string) {
  const errors: { email?: string; password?: string } = {}
  if (!email.trim()) errors.email = "Enter your email"
  else if (email.trim().length > 254 || !EMAIL_RE.test(email.trim()))
    errors.email = "Enter a valid email address"
  if (!password) errors.password = "Enter a password"
  else if (password.length < 10) errors.password = "Password must be at least 10 characters"
  else if (new TextEncoder().encode(password).length > 72)
    errors.password = "Password must be at most 72 characters"
  else if (!/[A-Za-z]/.test(password) || !/\d/.test(password))
    errors.password = "Password must contain both letters and digits"
  return errors
}

function OutlineButton({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <button
      type="button"
      className="flex h-10 w-full items-center justify-center gap-2 rounded-[3px] border border-[#C1C7D0] bg-white text-sm font-bold text-[#172B4D] hover:bg-[#F4F5F7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB]"
    >
      {icon}
      {children}
    </button>
  )
}

export default function SignupPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [formError, setFormError] = useState("")
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (loading) return
    setFormError("")
    const next = validate(email, password)
    setErrors(next)
    if (next.email || next.password) return

    setLoading(true)
    try {
      await signup(email.trim(), password)
      // Full navigation to the login route after success.
      window.location.assign("/login")
    } catch (err) {
      if (err instanceof SignupError) {
        setErrors(err.fieldErrors)
        setFormError(err.message)
      } else {
        setFormError("We couldn't create your account. Please try again later.")
      }
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-10 overflow-auto bg-[#FAFBFC] text-left font-sans text-[#172B4D]">
      <LeftIllustration />
      <RightIllustration />
      <div className="relative z-10 flex min-h-full items-start justify-center sm:px-4 sm:pt-[50px] sm:pb-8">
        <main className="w-full bg-white px-6 py-10 shadow-[0_0_10px_rgba(9,30,66,0.15)] sm:max-w-[400px] sm:px-10">
          <AtlassianLogo />
          <h1 className="mb-6 mt-6 text-center text-base font-bold leading-6 text-[#172B4D]">
            Sign up to continue
          </h1>

          <form onSubmit={handleSubmit} noValidate className="text-sm">
            {formError && (
              <div role="alert" className="mb-4 flex items-start gap-3 rounded-[3px] bg-[#FFEBE6] p-4">
                <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#DE350B]" aria-hidden="true" />
                <p className="text-sm text-[#172B4D]">{formError}</p>
              </div>
            )}

            <label htmlFor="email" className="mb-1 block text-xs font-bold text-[#172B4D]">
              Email
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              autoFocus
              maxLength={254}
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "email-error" : undefined}
              className={`${inputCls} ${errors.email ? "border-[#DE350B]" : "border-[#C1C7D0]"}`}
            />
            {errors.email && (
              <p id="email-error" className="mt-1 text-xs text-[#DE350B]">
                {errors.email}
              </p>
            )}

            <label htmlFor="password" className="mb-1 mt-4 block text-xs font-bold text-[#172B4D]">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              maxLength={72}
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={!!errors.password}
              aria-describedby={errors.password ? "password-hint password-error" : "password-hint"}
              className={`${inputCls} ${errors.password ? "border-[#DE350B]" : "border-[#C1C7D0]"}`}
            />
            <p id="password-hint" className="mt-1 text-xs text-[#6B778C]">
              {PASSWORD_HINT}
            </p>
            {errors.password && (
              <p id="password-error" className="mt-1 text-xs text-[#DE350B]">
                {errors.password}
              </p>
            )}

            <p className="mt-4 text-xs leading-5 text-[#172B4D]">
              By clicking 'Sign up', you acknowledge the{" "}
              <a
                href="https://www.atlassian.com/legal/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                className={`${linkCls} inline-flex items-center gap-0.5`}
              >
                Atlassian Privacy Policy
                <ExternalLink className="h-3 w-3" aria-label="(opens in a new tab)" />
              </a>
              .
            </p>

            <button
              type="submit"
              disabled={loading}
              className="mt-4 h-10 w-full rounded-[3px] bg-[#1868DB] text-sm font-bold text-white hover:bg-[#0C55BA] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:bg-[#8FB3EC]"
            >
              {loading ? "Signing up…" : "Sign up"}
            </button>

            <p className="mb-4 mt-6 text-center font-semibold text-[#5E6C84]">Or continue with:</p>
            <div className="space-y-4">
              <OutlineButton icon={<GoogleIcon />}>Google</OutlineButton>
              <OutlineButton icon={<MicrosoftIcon />}>Microsoft</OutlineButton>
              <OutlineButton icon={<AppleIcon />}>Apple</OutlineButton>
              <OutlineButton icon={<SlackIcon />}>Slack</OutlineButton>
            </div>

            <p className="mt-6 text-center">
              <a href="/login" className={linkCls.replace("underline", "")}>
                Already have an Atlassian account? Log in
              </a>
            </p>
          </form>

          <hr className="my-6 border-[#DFE1E6]" />
          <footer className="text-center text-xs text-[#5E6C84]">
            <AtlassianLogo size="sm" markColor="#5E6C84" textColor="#5E6C84" className="mb-3" />
            <p>
              <a
                href="https://www.atlassian.com/software"
                target="_blank"
                rel="noopener noreferrer"
                className={`${linkCls} inline-flex items-center gap-0.5`}
              >
                One account
                <ExternalLink className="h-3 w-3" aria-label="(opens in a new tab)" />
              </a>{" "}
              for Jira, Confluence, Trello and more.
            </p>
          </footer>
        </main>
      </div>
    </div>
  )
}
