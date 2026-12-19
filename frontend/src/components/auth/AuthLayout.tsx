import type { ReactNode } from "react"

import { AtlassianLogo } from "@/components/auth/AtlassianLogo"
import { AuthHeading } from "@/components/auth/AuthHeading"
import {
  LeftIllustration,
  RightIllustration,
} from "@/components/auth/LoginIllustrations"

/**
 * Shared shell for Login, Sign up and Can't log in. The page is exactly the
 * viewport tall and never scrolls; only the card scrolls (scrollbar hidden).
 */
export function AuthLayout({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <div className="relative h-[100dvh] overflow-hidden bg-[#FAFBFC] text-left font-sans text-[#172B4D]">
      <LeftIllustration />
      <RightIllustration />
      <div className="relative z-10 flex h-full items-center justify-center px-4 py-8">
        <main className="no-scrollbar max-h-full w-full max-w-[400px] overflow-y-auto bg-white px-6 py-10 shadow-[0_0_10px_rgba(9,30,66,0.15)] sm:px-10">
          <AtlassianLogo />
          <AuthHeading>{heading}</AuthHeading>
          {children}
        </main>
      </div>
    </div>
  )
}
