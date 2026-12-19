export function initials(name: string | null | undefined): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return "?"
  const letters = parts.length === 1 ? parts[0].slice(0, 2) : parts[0][0] + parts[parts.length - 1][0]
  return letters.toUpperCase()
}

const AVATAR_COLORS = ["#5E4DB2", "#1D2B4F", "#216E4E", "#A54800", "#943D73", "#206A83"]

export function avatarColor(name: string): string {
  let h = 0
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return AVATAR_COLORS[h % AVATAR_COLORS.length]
}

export function relativeTime(iso: string, now = new Date()): string {
  const then = new Date(iso)
  const mins = Math.floor((now.getTime() - then.getTime()) / 60000)
  if (mins < 1) return "just now"
  if (mins < 60) return `${mins} minute${mins === 1 ? "" : "s"} ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`
  const days = Math.floor(hours / 24)
  if (days < 2) return "yesterday"
  return then.toLocaleDateString("en-GB", { day: "numeric", month: "long" })
}

/** Section label used on the For you list. */
export function recencyGroup(iso: string, now = new Date()): string {
  const days = (now.getTime() - new Date(iso).getTime()) / 86400000
  if (days < 1) return "Today"
  if (days < 2) return "Yesterday"
  if (days < 7) return "In the last week"
  if (days < 31) return "In the last month"
  return "Older"
}
