interface ZenWorkLogoProps {
  className?: string
  markColor?: string
  textColor?: string
  size?: "lg" | "sm"
}

export function ZenWorkLogo({
  className = "",
  markColor = "#1868DB",
  textColor = "#1868DB",
  size = "lg",
}: ZenWorkLogoProps) {
  const lg = size === "lg"
  return (
    <div
      className={`flex items-center justify-center gap-2 ${className}`}
      aria-label="ZenWork"
    >
      <svg
        viewBox="0 0 32 32"
        className={lg ? "h-8 w-8" : "h-5 w-5"}
        fill="none"
        stroke={markColor}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M6 7h20L6 25h20" />
      </svg>
      <span
        className={`font-extrabold uppercase tracking-wider ${
          lg ? "text-[32px] leading-8" : "text-xl leading-5"
        }`}
        style={{ color: textColor }}
      >
        ZenWork
      </span>
    </div>
  )
}
