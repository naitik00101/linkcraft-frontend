import { cn } from "@/lib/utils"

export interface StatItem {
  value: string
  label: string
  hint?: string
}

export interface StatStripProps {
  items: StatItem[]
  inline?: boolean
}

export function StatStrip({ items, inline }: StatStripProps) {
  if (!items.length) return null
  return (
    <dl className={cn("k-stats", inline && "k-stats-inline")}>
      {items.map((item, i) => (
        <div className="k-stat" key={`${i}-${item.label}`}>
          <dt className="k-stat-label">{item.label}</dt>
          <dd className="k-stat-value">
            {item.value}
            {item.hint && <span className="k-stat-hint">{item.hint}</span>}
          </dd>
        </div>
      ))}
    </dl>
  )
}
