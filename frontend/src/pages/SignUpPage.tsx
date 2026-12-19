import { useState, type FormEvent, type ReactNode } from "react"
import { ExternalLink } from "lucide-react"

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

const linkCls = "text-[#0C66E4] underline hover:text-[#0055CC]"

function OutlineButton({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <button
      type="button"
      className="flex h-10 w-full items-center justify-center gap-2 rounded-[3px] border border-[#8590A2] bg-white text-sm font-bold text-[#172B4D] hover:bg-[#F4F5F7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB]"
    >
      {icon}
      {children}
    </button>
  )
}

export default function SignUpPage() {
  const [email, setEmail] = useState("")
  const [error, setError] = useState("")
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError("Enter a valid email address")
      return
    }
    setError("")
    setSubmitted(true)
  }

  return (
    <div className="fixed inset-0 z-10 overflow-auto bg-[#FAFBFC] text-left font-sans text-[#172B4D]">
      <LeftIllustration />
      <RightIllustration />
      <div className="relative flex min-h-full items-start justify-center px-4 py-12">
        <main className="w-full max-w-[400px] bg-white px-10 pb-8 pt-10 shadow-[0_0_10px_rgba(9,30,66,0.15)]">
          <AtlassianLogo />
          <h2 className="mb-5 mt-8 text-center text-base font-bold leading-5 tracking-normal text-[#172B4D]">
            Sign up to continue
          </h2>

          {submitted ? (
            <p role="status" className="py-6 text-center text-sm">
              Check your email to finish signing up.
            </p>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="text-xs tracking-normal">
              <label htmlFor="email" className="mb-1 block text-xs font-bold leading-4 text-[#172B4D]">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                autoFocus
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={!!error}
                aria-describedby={error ? "email-error" : undefined}
                className={`h-10 w-full rounded-[3px] border bg-white px-2 text-sm text-[#172B4D] placeholder:text-[#626F86] outline-none focus:border-[#1868DB] focus:ring-1 focus:ring-[#1868DB] ${error ? "border-[#DE350B]" : "border-[#8590A2]"}`}
              />
              {error && (
                <p id="email-error" className="mt-1 text-xs text-[#DE350B]">
                  {error}
                </p>
              )}

              <p className="my-3 text-xs leading-5 text-[#172B4D]">
                By clicking 'Sign up', you acknowledge the{" "}
                <a href="#" className={linkCls}>
                  Atlassian Privacy Policy
                  <ExternalLink className="ml-0.5 inline h-3 w-3 align-[-1px]" aria-hidden="true" />
                </a>
                .
              </p>

              <button
                type="submit"
                className="h-10 w-full rounded-[3px] bg-[#1868DB] text-sm font-bold text-white hover:bg-[#0C55BA] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB] focus-visible:ring-offset-2"
              >
                Sign up
              </button>

              <p className="mb-4 mt-6 text-center text-sm font-semibold text-[#44546F]">
                Or continue with:
              </p>
              <div className="space-y-4">
                <OutlineButton icon={<GoogleIcon />}>Google</OutlineButton>
                <OutlineButton icon={<MicrosoftIcon />}>Microsoft</OutlineButton>
                <OutlineButton icon={<AppleIcon />}>Apple</OutlineButton>
                <OutlineButton icon={<SlackIcon />}>Slack</OutlineButton>
              </div>

              <p className="mt-6 text-center text-sm">
                <a href="#/login" className="text-[#0C66E4] hover:underline">
                  Already have an Atlassian account? Log in
                </a>
              </p>
            </form>
          )}

          <hr className="my-6 border-[#DFE1E6]" />
          <footer className="text-center text-xs text-[#172B4D]">
            <AtlassianLogo size="sm" markColor="#626F86" textColor="#626F86" className="mb-2" />
            <p>
              <a href="#" className={linkCls}>
                One account
                <ExternalLink className="ml-0.5 inline h-3 w-3 align-[-1px]" aria-hidden="true" />
              </a>{" "}
              for Jira, Confluence, Trello and more.
            </p>
          </footer>
        </main>
      </div>
    </div>
  )
}
