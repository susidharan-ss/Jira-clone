import type { ReactNode } from "react"

/** The one heading style shared by Login, Sign up and Can't log in. */
export const authHeadingCls =
  "mb-6 mt-6 text-center font-sans text-base font-bold leading-6 tracking-normal text-[#172B4D]"

export function AuthHeading({ children }: { children: ReactNode }) {
  return <h1 className={authHeadingCls}>{children}</h1>
}
