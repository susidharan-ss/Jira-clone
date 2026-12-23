/** Formats a YYYY-MM-DD value as a local date, so the day never shifts by time zone. */
export function formatDate(value: string | null): string {
  if (!value) return "None"
  const [y, m, d] = value.split("-").map(Number)
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
}

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return [h && `${h}h`, (m || !h) && `${m}m`].filter(Boolean).join(" ")
}
