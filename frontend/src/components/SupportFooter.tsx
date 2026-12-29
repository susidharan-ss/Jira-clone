import zenworkMark from "@/assets/zenwork-mark.png"

/** The /support page footer: "Zenwork" wordmark, divider and tagline, with a faint skyline on the right. */
export default function SupportFooter() {
  return (
    <footer className="relative flex min-h-[76px] shrink-0 items-center overflow-hidden border-t border-[#E3ECFC] bg-[#F5F8FE] text-left">
      {/* Uses the pixel coordinates of the design. Hidden on small screens, where it would sit under the text. */}
      <svg
        viewBox="1240 766 385 75"
        className="pointer-events-none absolute bottom-0 right-0 hidden h-[75px] w-[385px] md:block"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M1240 841c60-18 130-28 200-30s130-14 185-22v52z" fill="#E6F0FE" />
        <path d="M1530 841v-22c-6-22 8-38 27-38 5-12 30-15 39 0 17 1 29 16 29 33v27z" fill="#DCE9FD" />
        <path d="M1571 841v-27c2-23 30-23 32 0v27z" fill="#C9DDFC" />
        <g fill="#D6E6FE">
          <path d="M1370 821c-2-9 7-14 15-11 5-12 22-10 23 3 8 0 12 4 12 8z" />
          <path d="M1449 803c0-7 7-9 12-7 3-11 20-11 22 1 6 0 9 2 9 6z" />
          <path d="M1480 829c-3-9 10-15 20-12 7-15 33-13 36 3 10-1 18 3 18 9z" />
        </g>
      </svg>

      <div className="relative flex flex-wrap items-center gap-y-[4px] px-[35px] py-[8px]">
        <div className="flex items-center gap-[11px]">
          <img src={zenworkMark} alt="" className="h-[31px] w-auto object-contain" />
          <span className="text-[23px] font-bold leading-[32px] tracking-normal text-[#0A1B45]">Zenwork</span>
        </div>
        <span className="ml-[37px] h-[31px] w-px bg-[#8993A4]" aria-hidden="true" />
        <p className="ml-[36px] text-[15px] font-medium leading-[24px] tracking-normal text-[#172B4D]">
          Build. Collaborate. Grow.
        </p>
      </div>
    </footer>
  )
}
