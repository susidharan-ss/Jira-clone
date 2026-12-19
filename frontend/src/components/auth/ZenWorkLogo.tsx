import zenworkMark from "@/assets/zenwork-mark.png"

interface ZenWorkLogoProps {
  className?: string
  textColor?: string
  size?: "lg" | "sm"
}

export function ZenWorkLogo({
  className = "",
  textColor = "#1868DB",
  size = "lg",
}: ZenWorkLogoProps) {
  const lg = size === "lg"
  return (
    <div
      className={`flex items-center justify-center gap-2 ${className}`}
      aria-label="ZenWork"
    >
      <img
        src={zenworkMark}
        alt=""
        className={`w-auto object-contain ${lg ? "h-8" : "h-5"}`}
      />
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
