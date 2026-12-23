import type { ReactNode } from "react"

import { ZenWorkLogo } from "@/components/auth/ZenWorkLogo"
import { AuthHeading } from "@/components/auth/AuthHeading"
import {
  LeftIllustration,
  RightIllustration,
} from "@/components/auth/LoginIllustrations"

/**
 * Shared shell for Login, Sign up and Can't log in. The page is exactly the
 * viewport tall and never scrolls; only the card scrolls (scrollbar hidden).
 */
export function AuthLayout({
  heading,
  footnote,
  children,
}: {
  heading: string
  /** Optional muted line centred below the card, at the bottom of the page. */
  footnote?: string
  children: ReactNode
}) {
  return (
    <div className="relative h-[100dvh] overflow-hidden bg-[#FAFBFC] text-left font-sans text-[#172B4D]">
      <LeftIllustration />
      <RightIllustration />
      <div
        className={`relative z-10 flex h-full px-4 pb-0 pt-8 ${footnote ? "flex-col items-center justify-end" : "items-end justify-center"}`}
      >
        <main className="no-scrollbar max-h-[calc(100dvh-2rem)] w-full max-w-[400px] overflow-y-auto bg-white px-6 py-10 shadow-[0_0_10px_rgba(9,30,66,0.15)] sm:px-10">
          <ZenWorkLogo />
          <AuthHeading>{heading}</AuthHeading>
          {children}
        </main>
        {footnote && <p className="shrink-0 py-2 text-center text-xs text-[#5E6C84]">{footnote}</p>}
      </div>
    </div>
  )
}
