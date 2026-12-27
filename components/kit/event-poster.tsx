import { cn } from "@/lib/utils"

export interface EventPosterProps {
  startsAt: string
  title: string
  label?: string
  wide?: boolean
}

export function EventPoster({
  startsAt,
  title,
  label,
  wide,
}: EventPosterProps) {
  const date = new Date(startsAt)
  const valid = !Number.isNaN(date.getTime())
  return (
    <div className={cn("k-poster", wide && "k-poster-wide")} aria-hidden="true">
      <div className="k-poster-art">
        {valid && (
          <span className="k-poster-day" suppressHydrationWarning>
            {date.getDate()}
          </span>
        )}
        <span className="k-poster-text">
          {valid && (
            <span className="k-poster-month" suppressHydrationWarning>
              {date.toLocaleDateString("en-IN", { month: "long" })}
            </span>
          )}
          <span className="k-poster-title">{label || title}</span>
          <span className="k-poster-pill" />
        </span>
      </div>
    </div>
  )
}
