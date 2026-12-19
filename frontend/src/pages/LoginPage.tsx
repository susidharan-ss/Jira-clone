import { useState, type FormEvent, type ReactNode } from "react"
import { Eye, EyeOff, Info, TriangleAlert } from "lucide-react"

import { AtlassianLogo } from "@/components/auth/AtlassianLogo"
import {
  LeftIllustration,
  RightIllustration,
} from "@/components/auth/LoginIllustrations"
import {
  AppleIcon,
  GoogleIcon,
  MicrosoftIcon,
  PasskeyIcon,
  SlackIcon,
} from "@/components/auth/SocialIcons"
import { login } from "@/lib/api"

const inputCls =
  "h-10 w-full rounded-[3px] border-2 bg-white px-2 text-sm text-[#172B4D] placeholder:text-[#6B778C] outline-none focus:border-[#1868DB] focus:ring-2 focus:ring-[#1868DB]/40"

const linkCls = "text-[#1868DB] underline hover:text-[#0C4FB3]"

function OutlineButton({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <button
      type="button"
      className="flex h-10 w-full items-center justify-center gap-2 rounded-[3px] border-2 border-[#DFE1E6] bg-white text-sm font-bold text-[#172B4D] hover:bg-[#F4F5F7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB]"
    >
      {icon}
      {children}
    </button>
  )
}

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [remember, setRemember] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [loginError, setLoginError] = useState(false)
  const [loading, setLoading] = useState(false)
  const [signedIn, setSignedIn] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setLoginError(false)
    const next: { email?: string; password?: string } = {}
    if (!email.trim()) next.email = "Enter your email"
    if (!password) next.password = "Enter your password"
    setErrors(next)
    if (next.email || next.password) return

    setLoading(true)
    try {
      const tokens = await login(email.trim(), password)
      const store = remember ? localStorage : sessionStorage
      store.setItem("access_token", tokens.access_token)
      store.setItem("refresh_token", tokens.refresh_token)
      setSignedIn(true)
    } catch {
      setLoginError(true)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-10 overflow-auto bg-[#FAFBFC] text-left font-sans text-[#172B4D]">
      <LeftIllustration />
      <RightIllustration />
      <div className="relative flex min-h-full items-start justify-center px-4 py-8 sm:py-8">
        <main className="w-full max-w-[400px] bg-white px-6 py-10 shadow-[0_0_10px_rgba(9,30,66,0.15)] sm:px-10">
          <AtlassianLogo />
          <h2 className="mb-6 mt-6 text-center text-base font-bold leading-6 tracking-normal text-[#172B4D]">
            Log in to continue
          </h2>

          {signedIn ? (
            <p role="status" className="py-8 text-center text-sm">
              You are signed in.
            </p>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="text-sm">
              {loginError && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-3 rounded-[3px] bg-[#FFF7D6] p-4"
                >
                  <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#C25100]" aria-hidden="true" />
                  <p className="text-sm text-[#172B4D]">
                    Something went wrong while attempting to validate your credentials.
                  </p>
                </div>
              )}

              <label htmlFor="email" className="mb-1 block text-xs font-bold text-[#5E6C84]">
                Email<span className="text-[#DE350B]">*</span>
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                autoFocus
                placeholder="Enter your email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value)
                  setLoginError(false)
                }}
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
                className={`${inputCls} ${errors.email ? "border-[#DE350B]" : "border-[#DFE1E6]"}`}
              />
              {errors.email && (
                <p id="email-error" className="mt-1 text-xs text-[#DE350B]">
                  {errors.email}
                </p>
              )}

              <label htmlFor="password" className="mb-1 mt-4 block text-xs font-bold text-[#5E6C84]">
                Password<span className="text-[#DE350B]">*</span>
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value)
                    setLoginError(false)
                  }}
                  aria-invalid={!!errors.password}
                  aria-describedby={errors.password ? "password-error" : undefined}
                  className={`${inputCls} pr-10 ${errors.password ? "border-[#DE350B]" : "border-[#DFE1E6]"}`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#5E6C84] hover:text-[#172B4D]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p id="password-error" className="mt-1 text-xs text-[#DE350B]">
                  {errors.password}
                </p>
              )}

              <div className="mt-4 flex items-center gap-2">
                <input
                  id="remember"
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="h-4 w-4 accent-[#1868DB]"
                />
                <label htmlFor="remember">Remember me</label>
                <span title="Keeps you signed in on this device" className="text-[#8F4FD6]">
                  <Info className="h-4 w-4" aria-label="Remember me info" />
                </span>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-4 h-10 w-full rounded-[3px] bg-[#1868DB] text-sm font-bold text-white hover:bg-[#0C55BA] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? "Signing in…" : "Continue"}
              </button>

              <p className="mb-4 mt-6 text-center font-semibold text-[#5E6C84]">Or login with:</p>
              <OutlineButton icon={<PasskeyIcon />}>Passkey</OutlineButton>

              <p className="mb-4 mt-6 text-center font-semibold text-[#5E6C84]">Or continue with:</p>
              <div className="space-y-4">
                <OutlineButton icon={<GoogleIcon />}>Google</OutlineButton>
                <OutlineButton icon={<MicrosoftIcon />}>Microsoft</OutlineButton>
                <OutlineButton icon={<AppleIcon />}>Apple</OutlineButton>
                <OutlineButton icon={<SlackIcon />}>Slack</OutlineButton>
              </div>

              <p className="mt-6 text-center">
                <a href="#" className={linkCls}>Can't log in?</a>
                <span className="mx-2 text-[#5E6C84]">&bull;</span>
                <a href="#/signup" className={linkCls}>Create an account</a>
              </p>
            </form>
          )}

          <hr className="my-6 border-[#DFE1E6]" />
          <footer className="text-center text-xs text-[#5E6C84]">
            <AtlassianLogo size="sm" markColor="#5E6C84" textColor="#5E6C84" className="mb-3" />
            <p>
              <a href="#" className={linkCls}>One account</a> for Jira, Confluence, Trello and more.
            </p>
            <p className="mt-3">
              <a href="#" className={linkCls}>Privacy Policy</a>
              <span className="mx-2">&bull;</span>
              <a href="#" className={linkCls}>User Notice</a>
            </p>
          </footer>
        </main>
      </div>
    </div>
  )
}
