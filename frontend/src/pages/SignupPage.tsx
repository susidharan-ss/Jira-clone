import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react"
import { ExternalLink, TriangleAlert } from "lucide-react"

import { ZenWorkLogo } from "@/components/auth/ZenWorkLogo"
import { AuthLayout } from "@/components/auth/AuthLayout"
import {
  AppleIcon,
  GoogleIcon,
  MicrosoftIcon,
  SlackIcon,
} from "@/components/auth/SocialIcons"
import { SignupError, signup } from "@/lib/api"
import { Link, navigate } from "@/lib/router"

const inputCls =
  "h-10 w-full rounded-[3px] border bg-white px-2 text-sm text-[#172B4D] placeholder:text-[#6B778C] outline-none focus:bg-white focus:border-[#1868DB] focus:ring-2 focus:ring-[#1868DB]/40"

const linkCls =
  "text-[#1868DB] underline hover:text-[#0C4FB3] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB]"

const REDIRECT_SECONDS = 5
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
  const [createdMessage, setCreatedMessage] = useState<string | null>(null)
  const [secondsLeft, setSecondsLeft] = useState(REDIRECT_SECONDS)
  const loginBtnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previous = document.title
    document.title = "Sign up – TaskFlow"
    return () => {
      document.title = previous
    }
  }, [])

  useEffect(() => {
    if (createdMessage === null) return
    loginBtnRef.current?.focus()
    // Redirect once after 5 seconds; cleanup also covers the Login button
    // (unmount) so navigation cannot happen twice.
    const tick = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000)
    const redirect = setTimeout(() => navigate("/login"), REDIRECT_SECONDS * 1000)
    return () => {
      clearInterval(tick)
      clearTimeout(redirect)
    }
  }, [createdMessage])

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (loading) return
    setFormError("")
    const next = validate(email, password)
    setErrors(next)
    if (next.email || next.password) return

    setLoading(true)
    try {
      const message = await signup(email.trim(), password)
      setCreatedMessage(message || "Thanks for signing up. You can now log in to continue.")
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
    <AuthLayout heading="Sign up to continue">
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
                ZenWork Privacy Policy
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
              <Link href="/login" className={linkCls.replace("underline", "")}>
                Already have a ZenWork account? Log in
              </Link>
            </p>
          </form>

          <hr className="my-6 border-[#DFE1E6]" />
          <footer className="text-center text-xs text-[#5E6C84]">
            <ZenWorkLogo size="sm" textColor="#5E6C84" className="mb-3" />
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

          {createdMessage !== null && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="created-title"
                aria-describedby="created-desc"
                onKeyDown={(e) => {
                  // Only one focusable control: keep focus on it (simple focus trap).
                  if (e.key === "Tab") {
                    e.preventDefault()
                    loginBtnRef.current?.focus()
                  }
                }}
                className="w-full max-w-sm rounded-[3px] bg-white p-6 text-center text-[#172B4D] shadow-xl"
              >
                <h2 id="created-title" className="text-lg font-bold">
                  Your account has been created
                </h2>
                <p id="created-desc" className="mt-2 text-sm">
                  {createdMessage}
                </p>
                <p role="status" className="mt-2 text-xs text-[#5E6C84]">
                  Redirecting to the login screen in {secondsLeft}s…
                </p>
                <button
                  ref={loginBtnRef}
                  type="button"
                  onClick={() => navigate("/login")}
                  className="mt-4 h-10 w-full rounded-[3px] bg-[#1868DB] text-sm font-bold text-white hover:bg-[#0C55BA] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB] focus-visible:ring-offset-2"
                >
                  Login
                </button>
              </div>
            </div>
          )}
    </AuthLayout>
  )
}
