const UNITS = [
  ["year", 31536000, "y"],
  ["month", 2592000, "mo"],
  ["week", 604800, "w"],
  ["day", 86400, "d"],
  ["hour", 3600, "h"],
  ["minute", 60, "m"],
] as const

export function timeAgo(iso: string, short = false): string {
  const time = new Date(iso).getTime()
  if (Number.isNaN(time)) return ""
  const seconds = Math.max(0, (Date.now() - time) / 1000)
  for (const [unit, size, abbr] of UNITS) {
    const n = Math.floor(seconds / size)
    if (n >= 1) {
      return short ? `${n}${abbr} ago` : `${n} ${unit}${n === 1 ? "" : "s"} ago`
    }
  }
  return "just now"
}
