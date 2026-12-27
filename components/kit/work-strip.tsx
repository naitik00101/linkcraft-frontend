import { PortfolioCover } from "./portfolio-cover"

export interface WorkItem {
  title: string
  image?: string
}

export interface WorkStripProps {
  items: WorkItem[]
  max?: number
}

export function WorkStrip({ items, max = 4 }: WorkStripProps) {
  const shown = items.slice(0, max)
  if (!shown.length) return null
  return (
    <span className={`k-strip k-strip-${Math.min(max, 4)}`}>
      {shown.map((item, i) => (
        <PortfolioCover
          key={`${i}-${item.title}`}
          title={item.title}
          image={item.image}
        />
      ))}
    </span>
  )
}
