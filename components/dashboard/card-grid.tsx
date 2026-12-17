import type { CardDef } from "@/types/dashboard"
import { ActionButton } from "@/components/dashboard/action-button"
import { StatusBadge } from "@/components/dashboard/row-list"

export function CardGrid({ items }: { items: CardDef[] }) {
  return (
    <div className="clist">
      {items.map((c) => (
        <div className="dc" key={c.title}>
          <div className="inf">
            <div className="row">
              <h3>{c.title}</h3>
              {c.status && <StatusBadge status={c.status} />}
            </div>
            <small>{c.subtitle}</small>
          </div>
          {c.meta && (
            <div className="mt">
              {c.meta.strong && <b>{c.meta.strong}</b>}
              {c.meta.text}
            </div>
          )}
          {c.actions && (
            <div className="acts">
              {c.actions.map((a) => (
                <ActionButton key={a.label} action={a} />
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}
