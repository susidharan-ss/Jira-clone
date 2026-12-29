import { CircleCheck, ListChecks, Timer, TrendingDown, TrendingUp } from "lucide-react"
import { useEffect, useRef, useState } from "react"

import SupportFooter from "@/components/SupportFooter"
import { Button } from "@/components/ui/button"
import { Picker } from "@/components/ui/picker"
import { cn } from "@/lib/utils"

// Every figure on this screen is sample data from the design: there is no live metrics service yet.
const STATS = [
  { label: "Active Tasks", value: "1,248", change: "+12%", note: "vs last hour", icon: ListChecks, trend: TrendingUp },
  { label: "Velocity", value: "42.5 pts/hr", change: "+5.4%", note: "", icon: TrendingUp, trend: TrendingUp },
  { label: "Completion Rate", value: "94.2%", change: "+1.8%", note: "", icon: CircleCheck, trend: TrendingUp },
  { label: "Avg Response", value: "14.8 min", change: "-8%", note: "(faster)", icon: Timer, trend: TrendingDown },
]

const TABS = ["Overview", "Live Velocity", "Completed", "Errors"]

// Chart positions are in the pixel coordinates of the design; the chart scales them to its size.
const TIMES = ["15:00", "15:15", "15:30", "15:45", "16:00", "16:15", "16:30", "16:45", "17:00"]
const X = [121, 208, 295, 382, 469, 556, 643, 731, 817]
const Y_TICKS = ["1250", "1000", "750", "500", "250", "0"]
const ACTIVE = [504, 448, 465, 401, 439, 376, 411, 327, 369]
const COMPLETED = [522, 487, 502, 453, 477, 429, 454, 396, 422]
const TOP = 326
const BASELINE = 538

/** A smooth line through the points, flat at every point except the open right end. */
function curve(ys: number[], px: (x: number) => number, py: (y: number) => number) {
  return ys.slice(1).reduce((path, y, i) => {
    const mid = px((X[i] + X[i + 1]) / 2)
    const end = i === ys.length - 2 ? `${px(X[i + 1] - 29)},${py(y - 24)}` : `${mid},${py(y)}`
    return `${path} C${mid},${py(ys[i])} ${end} ${px(X[i + 1])},${py(y)}`
  }, `M${px(X[0])},${py(ys[0])}`)
}

const SERIES = [
  { name: "Active Workflows", color: "#0552CC", ys: ACTIVE },
  { name: "Completed Tasks", color: "#5599F5", ys: COMPLETED },
]

const STATUSES = [
  { name: "In Progress", percent: 54, color: "#0552CC" },
  { name: "Review", percent: 26, color: "#4C97F5" },
  { name: "To Do", percent: 12, color: "#8495B5" },
  { name: "Done", percent: 8, color: "#4FD0E4" },
]

// `done` and `active` are the lengths of the two bar segments, in percent of the track.
const PROJECTS = [
  { name: "Project Alpha", total: 342, done: 61, active: 26 },
  { name: "Zenwork Mobile", total: 289, done: 50, active: 26 },
  { name: "Design System", total: 210, done: 36, active: 23 },
  { name: "API Integration", total: 155, done: 27, active: 20 },
]

const CARD = "rounded-[9px] border border-[#DCDFE4] bg-white shadow-[0_1px_3px_rgba(9,30,66,0.08)]"
const CARD_TITLE = "m-0 text-[17px] font-bold leading-[24px] tracking-normal text-[#0A1B45]"
const CONTROL =
  "h-[34px] rounded-[5px] border border-[#C7CDD8] bg-white px-[11px] text-[13px] font-medium text-[#172B4D]"

/** A header dropdown. It offers one choice because the sample data has only one. */
function HeaderPicker({ label, value }: { label: string; value: string }) {
  return (
    <Picker
      label={label}
      icon={<span>{label}:</span>}
      value={value}
      options={[{ value, label: value }]}
      onChange={() => {}}
      className={cn(CONTROL, "gap-[4px] after:ml-[5px] after:size-[6px] after:-translate-y-[2px] after:rotate-45 after:border-b-[1.5px] after:border-r-[1.5px] after:border-current")}
    />
  )
}

/** Fills its parent. The plot is redrawn for the measured size, so text and dots are never stretched. */
function ActivityChart() {
  const ref = useRef<SVGSVGElement>(null)
  const [{ width, height }, setSize] = useState({ width: 783, height: 256 })

  useEffect(() => {
    const svg = ref.current
    if (!svg) return
    const observer = new ResizeObserver(([{ contentRect }]) => {
      if (contentRect.width && contentRect.height) setSize(contentRect)
    })
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])

  // Margins around the plot: 57px left, 30px right, 16px above and 28px below.
  const px = (x: number) => 57 + ((x - X[0]) / (X[X.length - 1] - X[0])) * (width - 87)
  const py = (y: number) => 16 + ((y - TOP) / (BASELINE - TOP)) * (height - 44)
  const highlight = px(X[7])

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${width} ${height}`}
      className="absolute inset-0 block size-full"
      role="img"
      aria-label="Active workflows and completed tasks from 15:00 to 17:00. At 16:45 there are 1,248 active tasks and 842 completed."
    >
      <defs>
        {SERIES.map(({ name, color }, i) => (
          <linearGradient key={name} id={`live-area-${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={color} stopOpacity="0.22" />
            <stop offset="1" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        ))}
      </defs>
      <g fontSize="12.5" fill="#5E6C84">
        {Y_TICKS.map((tick, i) => {
          const y = py(TOP + i * 42.4)
          return (
            <g key={tick}>
              <path d={`M${px(X[0])} ${y}H${px(X[X.length - 1])}`} stroke="#E4E8F0" />
              <text x={px(X[0]) - 12} y={y + 4} textAnchor="end">{tick}</text>
            </g>
          )
        })}
        {TIMES.map((time, i) => (
          <text key={time} x={px(X[i])} y={height - 7} textAnchor="middle">{time}</text>
        ))}
      </g>
      {SERIES.map(({ name, color, ys }, i) => (
        <g key={name}>
          <path d={`${curve(ys, px, py)} V${py(BASELINE)} H${px(X[0])} Z`} fill={`url(#live-area-${i})`} />
          <path d={curve(ys, px, py)} fill="none" stroke={color} strokeWidth="2.5" />
        </g>
      ))}
      <path d={`M${highlight} ${py(TOP + 1)}V${py(BASELINE)}`} stroke="#8993A4" strokeDasharray="4 4" />
      {SERIES.map(({ name, color, ys }) => (
        <g key={name} fill={color}>
          {X.slice(1, -1).map((x, i) => (
            <circle key={x} cx={px(x)} cy={py(ys[i + 1])} r="5" stroke={x === X[7] ? "white" : "none"} strokeWidth="1.5" />
          ))}
        </g>
      ))}
      {/* The tooltip of the highlighted time. */}
      <g fontSize="12.5" fill="#172B4D" transform={`translate(${highlight - 731} 0)`}>
        <rect x="586" y="12" width="135" height="69" rx="6" fill="white" stroke="#DCDFE4" />
        <text x="594" y="31" fontWeight="700">16:45</text>
        <circle cx="597" cy="46" r="4" fill="#0552CC" />
        <text x="606" y="50">Active Tasks: <tspan fontWeight="600">1,248</tspan></text>
        <circle cx="597" cy="65" r="4" fill="#5599F5" />
        <text x="606" y="69">Completed: <tspan fontWeight="600">842</tspan></text>
      </g>
    </svg>
  )
}

export default function LiveChatPage() {
  useEffect(() => {
    const previous = document.title
    document.title = "Live Charts – TaskFlow"
    return () => {
      document.title = previous
    }
  }, [])

  return (
    // The document itself does not scroll (see index.css), so this element does.
    <main className="flex h-full flex-col overflow-y-auto bg-[#F8FAFD] text-left tracking-normal text-[#172B4D]">
      <div className="flex w-full shrink-0 grow flex-col px-[16px] sm:px-[32px] pb-[23px] pt-[30px]">
        <header className="flex flex-wrap items-center gap-x-[16px] gap-y-[12px]">
          <h1 className="m-0 text-[27px] font-bold leading-[34px] tracking-normal text-[#0A1B45]">Live Charts</h1>
          <span className="flex items-center gap-[5px] rounded-full bg-[#DFF7EA] px-[8px] text-[12px] font-bold leading-[22px] text-[#137A48]">
            <span className="size-[6px] rounded-full bg-current" aria-hidden="true" />
            LIVE
          </span>
          <p className="-ml-[7px] text-[13px] text-[#44546F]">Updated just now</p>
          <div className="ml-auto flex flex-wrap items-center gap-[14px]">
            <HeaderPicker label="Timeframe" value="Last 24 hours" />
            <HeaderPicker label="Filter" value="All Projects" />
            <Button type="button" variant="ghost" className={CONTROL}>
              Export
            </Button>
          </div>
        </header>

        <ul className="m-0 mt-[24px] grid list-none gap-[17px] p-0 sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map(({ label, value, change, note, icon: Icon, trend: Trend }) => (
            <li key={label} className={cn(CARD, "flex min-h-[108px] items-start justify-between px-[16px] pt-[15px] pb-[12px]")}>
              <div>
                <p className="text-[14px] leading-[20px]">{label}</p>
                <p className="mt-[2px] text-[24px] font-bold leading-[30px] text-[#0A1B45]">{value}</p>
                <p className="mt-[4px] flex items-center gap-[5px] text-[12.5px] leading-[18px] text-[#44546F]">
                  <Trend size={14} className="text-[#137A48]" aria-hidden="true" />
                  <span>
                    <span className="text-[#137A48]">{change}</span> {note}
                  </span>
                </p>
              </div>
              <span className="flex size-[34px] shrink-0 items-center justify-center rounded-[6px] bg-[#E6F0FE] text-[#0552CC]">
                <Icon size={21} aria-hidden="true" />
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-[17px] grid grow gap-[17px] lg:grid-cols-[minmax(0,783fr)_minmax(0,355fr)]">
          <section aria-labelledby="live-activity" className={cn(CARD, "flex min-w-0 flex-col pb-[13px]")}>
            <div className="flex flex-wrap items-start justify-between gap-[10px] px-[16px] pt-[14px]">
              <div>
                <h2 id="live-activity" className={CARD_TITLE}>Real-time Activity &amp; Velocity</h2>
                <p className="text-[13px] leading-[20px] text-[#44546F]">
                  Concurrent activity and completed items across all teams
                </p>
              </div>
              {/* Static: there is no data behind the other views yet. */}
              <div className="mt-[6px] flex flex-wrap rounded-[7px] bg-[#EEF1F6] p-[2px]">
                {TABS.map((tab, i) => (
                  <button
                    key={tab}
                    type="button"
                    aria-pressed={i === 0}
                    className={cn(
                      "h-[26px] rounded-[5px] px-[9px] text-[13px] text-[#44546F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1868DB]",
                      i === 0 && "bg-white font-semibold text-[#0552CC] shadow-sm",
                    )}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
            <ul className="m-0 mt-[13px] flex h-[22px] list-none justify-end gap-[14px] p-0 pr-[17px] text-[13px]">
              {SERIES.map(({ name, color }) => (
                <li key={name} className="flex items-center gap-[5px]">
                  <span className="size-[10px] rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
                  {name}
                </li>
              ))}
            </ul>
            <div className="relative mt-[3px] min-h-[256px] grow overflow-x-auto">
              <div className="absolute inset-0 min-w-[640px]">
                <ActivityChart />
              </div>
            </div>
          </section>

          <div className="flex min-w-0 flex-col gap-[17px]">
            <section aria-labelledby="live-status" className={cn(CARD, "flex min-h-[189px] grow flex-col px-[16px] pt-[14px] pb-[12px]")}>
              <h2 id="live-status" className={CARD_TITLE}>Task Distribution by Status</h2>
              <div className="mt-[13px] flex grow items-center justify-center gap-[28px]">
                <svg viewBox="0 0 120 120" className="size-[120px] shrink-0 2xl:size-[160px]" aria-hidden="true">
                  {STATUSES.map(({ name, percent, color }, i) => (
                    <circle
                      key={name}
                      cx="60"
                      cy="60"
                      r="50"
                      fill="none"
                      stroke={color}
                      strokeWidth="19"
                      pathLength="100"
                      strokeDasharray={`${percent - 0.4} 100`}
                      strokeDashoffset={-STATUSES.slice(0, i).reduce((sum, s) => sum + s.percent, 0)}
                      transform="rotate(-90 60 60)"
                    />
                  ))}
                  <text x="60" y="60" textAnchor="middle" fontSize="20" fontWeight="700" fill="#0A1B45">1,248</text>
                  <text x="60" y="77" textAnchor="middle" fontSize="12.5" fill="#44546F">Total</text>
                </svg>
                <ul className="m-0 list-none p-0 text-[13px] leading-[24.5px]">
                  {STATUSES.map(({ name, percent, color }) => (
                    <li key={name} className="flex items-center gap-[7px] whitespace-nowrap">
                      <span className="size-[10px] rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
                      {name} ({percent}%)
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            <section aria-labelledby="live-projects" className={cn(CARD, "flex grow flex-col px-[16px] pt-[15px] pb-[13px]")}>
              <h2 id="live-projects" className={CARD_TITLE}>Top Active Projects</h2>
              <ul className="m-0 mt-[10px] flex grow list-none flex-col justify-around p-0 text-[13px] leading-[25px]">
                {PROJECTS.map(({ name, total, done, active }) => (
                  <li key={name} className="flex items-center gap-[10px]">
                    <span className="w-[95px] shrink-0 whitespace-nowrap">{name}</span>
                    <span className="flex h-[10px] flex-1 gap-[2px] overflow-hidden rounded-[2px] bg-[#E1E4EA]" aria-hidden="true">
                      <span className="bg-[#0552CC]" style={{ width: `${done}%` }} />
                      <span className="bg-[#4C97F5]" style={{ width: `${active}%` }} />
                    </span>
                    <span className="w-[26px] shrink-0 text-right font-bold">{total}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
      <SupportFooter compact />
    </main>
  )
}
