import type { ReactNode, SVGProps } from "react"

// Thin-stroke 16px outline icons approximating Jira's sidebar glyphs.
// Colour comes from `currentColor`, so rows control it through text classes.
function Svg({ children, ...rest }: SVGProps<SVGSVGElement> & { children: ReactNode }) {
  return (
    <svg
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
      {...rest}
    >
      {children}
    </svg>
  )
}

export const ForYouIcon = () => (
  <Svg>
    <circle cx="8" cy="8" r="6.5" />
    <circle cx="8" cy="6.5" r="2" />
    <path d="M4.2 12.4c.8-1.6 2.2-2.4 3.8-2.4s3 .8 3.8 2.4" />
  </Svg>
)

export const RecentIcon = () => (
  <Svg>
    <circle cx="8" cy="8" r="6.5" />
    <path d="M8 4.3V8l2.5 1.6" />
  </Svg>
)

export const StarredIcon = () => (
  <Svg>
    <path d="M8 1.8l1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6z" />
  </Svg>
)

export const AppsIcon = () => (
  <Svg>
    <rect x="2" y="2" width="4.2" height="4.2" rx="1" />
    <rect x="9.8" y="2" width="4.2" height="4.2" rx="1" />
    <rect x="2" y="9.8" width="4.2" height="4.2" rx="1" />
    <path d="M11.9 9.8v4.2M9.8 11.9H14" />
  </Svg>
)

export const SpacesIcon = () => (
  <Svg>
    <circle cx="8" cy="8" r="3.2" />
    <path d="M12.6 6.2c1.5-1.8 2-3.3 1.3-3.9-.9-.7-3.2.4-5.4 2.5M3.4 9.8C1.9 11.6 1.4 13.1 2.1 13.7c.9.7 3.2-.4 5.4-2.5" />
  </Svg>
)

export const MoreSpacesIcon = () => (
  <Svg>
    <path d="M2 4h12M2 8h8M2 12h12" />
  </Svg>
)

export const FiltersIcon = () => (
  <Svg>
    <path d="M2 4h12M4 8h8M6 12h4" />
  </Svg>
)

export const DashboardsIcon = () => (
  <Svg>
    <rect x="2" y="2" width="12" height="12" rx="1.5" />
    <path d="M7 2v12M7 8h7" />
  </Svg>
)

export const TeamsIcon = () => (
  <svg width={16} height={16} viewBox="0 0 16 16" aria-hidden="true" className="shrink-0">
    <rect width="16" height="16" rx="3" fill="#DCDFE4" />
    <circle cx="5.6" cy="6" r="1.6" fill="#292A2E" />
    <circle cx="10.4" cy="6" r="1.6" fill="#292A2E" />
    <path d="M3 11.5c0-1.4 1.2-2.3 2.6-2.3s2.6.9 2.6 2.3zM7.8 11.5c0-1.4 1.2-2.3 2.6-2.3s2.6.9 2.6 2.3z" fill="#292A2E" />
  </svg>
)

export const CustomiseIcon = () => (
  <Svg>
    <path d="M2 4.5h5M11 4.5h3M2 11.5h2M8 11.5h6" />
    <rect x="7" y="3" width="4" height="3" rx=".8" />
    <rect x="4" y="10" width="4" height="3" rx=".8" />
  </Svg>
)

export const ChevronIcon = () => (
  <Svg className="ml-auto shrink-0 text-[#505258]">
    <path d="M6 3.5L10.5 8 6 12.5" />
  </Svg>
)

export const ExternalIcon = () => (
  <Svg className="ml-auto shrink-0 text-[#505258]">
    <path d="M12.5 9v3.5a1 1 0 0 1-1 1h-8a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1H7M9.5 2.5h4v4M13.5 2.5L7.5 8.5" />
  </Svg>
)
