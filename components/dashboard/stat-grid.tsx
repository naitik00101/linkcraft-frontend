import type { StatTuple } from "@/types/dashboard"

export function StatGrid({ items }: { items: StatTuple[] }) {
  return (
    <div className="dstats">
      {items.map(([label, value, note]) => (
        <div className="ds1" key={label}>
          <small>{label}</small>
          <b>{value}</b>
          <span>{note ?? ""}</span>
        </div>
      ))}
    </div>
  )
}
