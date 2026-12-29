import { ZenWorkLogo } from "@/components/auth/ZenWorkLogo"

/** The 404 page footer: logo, divider and tagline, with a faint landscape on the right. */
export default function NotFoundFooter() {
  return (
    <footer className="relative flex min-h-[57px] shrink-0 items-center overflow-hidden border-t border-[#E6EEFB] bg-[#F7F9FE] text-left">
      {/* Drawn on a 6x grid of the 309 x 57 design. Hidden on phones, where it would sit under the text. */}
      <svg
        viewBox="0 0 1854 342"
        className="pointer-events-none absolute bottom-0 right-0 hidden h-[57px] w-[309px] sm:block"
        aria-hidden="true"
        focusable="false"
      >
        {/* Dome, then the sloping ground in front of it */}
        <path d="M1300 210c20-35 40-50 70-52 45-75 120-118 200-118 95 0 170 55 210 135h74v167h-554z" fill="#E9F2FE" />
        <path d="M100 342C420 270 900 215 1330 200l524-20v162z" fill="#E9F1FE" />
        {/* Door-shaped arch */}
        <path d="M1592 342V218c4-45 38-75 76-75s72 30 76 75v124z" fill="#CEE1FE" />
        {/* Clouds */}
        <path d="M683 250c0-28 28-48 62-45 10-18 28-30 50-30s42 10 52 24c20 3 33 18 35 34z" fill="#D7E6FF" />
        <path d="M1047 166c-2-22 18-40 44-36 8-18 22-30 40-30s34 12 42 28c24 0 40 16 39 38z" fill="#E4EEFE" />
        <path d="M1200 290c-14 0-21-8-21-20 6-28 45-47 100-42 16-32 45-51 80-51 38 0 68 18 80 48 50-4 90 26 90 48 0 12-10 17-24 17z" fill="#D4E4FE" />
      </svg>

      <div className="relative flex flex-wrap items-center gap-x-4 gap-y-1 px-[22px] py-2 sm:gap-x-7">
        <ZenWorkLogo size="sm" />
        <span className="h-6 w-px bg-[#626F86]" aria-hidden="true" />
        <p className="text-[12px] font-medium leading-6 tracking-normal text-[#172B4D]">Build. Collaborate. Grow.</p>
      </div>
    </footer>
  )
}
