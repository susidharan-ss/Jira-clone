/** The API sends some UTC timestamps without an offset; don't read those as local time. */
export function formatDateTime(iso: string): string {
  const utc = /(Z|[+-]\d\d:?\d\d)$/.test(iso) ? iso : `${iso}Z`
  return new Date(utc).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })
}

/** Format a date-only "YYYY-MM-DD" without shifting it across timezones. */
export function formatDate(value: string): string {
  const [y, m, d] = value.split("-").map(Number)
  return new Date(y, m - 1, d).toLocaleDateString("en-GB", { dateStyle: "medium" })
}

export function formatMinutes(total: number): string {
  const h = Math.floor(total / 60)
  const m = total % 60
  return [h ? `${h}h` : "", m || !h ? `${m}m` : ""].filter(Boolean).join(" ")
}
