interface AtlassianLogoProps {
  className?: string
  markColor?: string
  textColor?: string
  size?: "lg" | "sm"
}

export function AtlassianLogo({
  className = "",
  markColor = "#1868DB",
  textColor = "#1868DB",
  size = "lg",
}: AtlassianLogoProps) {
  const lg = size === "lg"
  return (
    <div
      className={`flex items-center justify-center gap-2 ${className}`}
      aria-label="Atlassian"
    >
      <svg
        viewBox="0 0 32 32"
        className={lg ? "h-8 w-8" : "h-5 w-5"}
        fill={markColor}
        aria-hidden="true"
      >
        <path d="M9.6 14.6c-.4-.5-1.1-.4-1.400.1L.2 29.700c-.3.600.1 1.300.8 1.300h10.400c.4 0 .8-.2 1-.6 2.200-4.500.9-11.300-2.800-15.800Z" />
        <path d="M15.300 1.300c-3.900 6.200-3.600 13 .1 18.500l5 10c.2.400.6.700 1 .7h10.400c.7 0 1.100-.7.800-1.300L16.900 1.300c-.3-.6-1.300-.6-1.600 0Z" />
      </svg>
      <span
        className={`font-extrabold uppercase tracking-wider ${
          lg ? "text-[32px] leading-8" : "text-xl leading-5"
        }`}
        style={{ color: textColor }}
      >
        Atlassian
      </span>
    </div>
  )
}
