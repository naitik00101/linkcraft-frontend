import type { ActionDef, RowTuple } from "@/types/dashboard"
import { statusVariant } from "@/lib/dashboard"
import { Avatar } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ActionButton } from "@/components/dashboard/action-button"

/**
 * Row/line list renderers for dashboard blocks; status colour comes from statusVariant in lib/dashboard.
 */

export function StatusBadge({ status }: { status: string }) {
  return <Badge variant={statusVariant(status)}>{status}</Badge>
}

/** Avatar + name + detail + status, one per row. */
export function RowList({ items }: { items: RowTuple[] }) {
  return (
    <>
      {items.map(([name, detail, status, aside], i) => (
        <div className="m" key={i}>
          <Avatar name={name} />
          <div className="mi">
            <b>{name}</b>
            <small>{detail}</small>
          </div>
          {status && <StatusBadge status={status} />}
          <span className="fit">{aside ?? ""}</span>
        </div>
      ))}
    </>
  )
}

/** Compact label rows with an optional status, note or action on the right. */
export function LineList({
  items,
}: {
  items: {
    title: string
    sub?: string
    status?: string
    aside?: string
    action?: ActionDef
  }[]
}) {
  return (
    <>
      {items.map((i, index) => (
        <div className="trow" key={index}>
          <span>
            <b style={{ fontWeight: 500 }}>{i.title}</b>
            {i.sub && (
              <>
                <br />
                <small className="mut">{i.sub}</small>
              </>
            )}
          </span>
          {i.status && <StatusBadge status={i.status} />}
          {i.aside && <small className="mut">{i.aside}</small>}
          {i.action && <ActionButton action={i.action} />}
        </div>
      ))}
    </>
  )
}
