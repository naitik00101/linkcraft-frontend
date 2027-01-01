import Link from "next/link"
import type { Block } from "@/types/dashboard"
import { Avatar } from "@/components/ui/avatar"
import { ActionButton } from "@/components/dashboard/action-button"

/**
 * Read-only kanban columns; each card is a [name, detail, when, actions?] tuple from the dashboard config.
 */

type KanbanBlock =Extract<Block, { type: "kanban" }>

// Renders pipeline columns and applicant/candidate cards with optional inline action buttons.
export function KanbanBoard({ columns }: { columns: KanbanBlock["columns"] }) {
  return (
    <div className="kb d">
      {columns.map((col) => (
        <div className="kc" key={col.title}>
          <h4>
            {col.title} <span>{col.cards.length}</span>
          </h4>
          {col.cards.map(([name, detail, when, actions, href], i) => (
            <div className="kcard" key={`${name}-${i}`}>
              <div className="top">
                <Avatar name={name} />
                <div>
                  <b>{href ? <Link href={href}>{name}</Link> : name}</b>
                  <small>{detail}</small>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <small>{when}</small>
                <span style={{ display: "inline-flex", gap: 6, flexWrap: "wrap" }}>
                  {(actions ?? []).map((a) => (
                    <ActionButton key={a.label} action={a} />
                  ))}
                </span>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
