/**
 * Maps each dashboard block type (see types/dashboard.ts) to the component that draws it.
 */

import Link from "next/link"

import type { Block, DashboardRole, LinkDef } from "@/types/dashboard"
import { coverAt } from "@/lib/utils"
import { ActionButton } from "@/components/dashboard/action-button"
import { BarChart } from "@/components/dashboard/bar-chart"
import { CardGrid } from "@/components/dashboard/card-grid"
import { ChangePasswordForm } from "@/components/dashboard/change-password-form"
import { ChatPanel } from "@/components/dashboard/chat-panel"
import { ConfigForm } from "@/components/dashboard/config-form"
import { LiveMessages } from "@/components/dashboard/live-messages"
import { DataTable } from "@/components/dashboard/data-table"
import { KanbanBoard } from "@/components/dashboard/kanban-board"
import { DashboardHeader } from "@/components/dashboard/page-header"
import { LineList, RowList, StatusBadge } from "@/components/dashboard/row-list"
import { EmptyPlaceholder } from "@/components/empty-placeholder"
import { StatGrid } from "@/components/dashboard/stat-grid"
import { ToggleList } from "@/components/dashboard/toggle-list"
import { Icons } from "@/components/icons"

interface BlockRendererProps {
  blocks: Block[]
  role: DashboardRole
}

/** Turns a typed view definition into UI. Add a block type here and in types/dashboard.ts. */
export function BlockRenderer({ blocks, role }: BlockRendererProps) {
  return (
    <>
      {blocks.map((block, i) => (
        <BlockView key={i} block={block} role={role} />
      ))}
    </>
  )
}

// Links can be explicit hrefs or a view name; "dashboard"/empty means the role's home page.
function resolveLink(link: LinkDef, role: DashboardRole): string {
  if (link.href) return link.href
  return !link.view || link.view === "dashboard"
    ? `/dashboard/${role}`
    : `/dashboard/${role}/${link.view}`
}

function BlockView({ block, role }: { block: Block; role: DashboardRole }) {
  switch (block.type) {
    case "header":
      return (
        <DashboardHeader
          title={block.title}
          description={block.description}
          action={block.action}
        />
      )
    case "stats":
      return <StatGrid items={block.items} />
    case "note":
      return (
        <div className={"dnote" + (block.tone === "warn" ? " warn" : "")}>
          {block.text}
        </div>
      )
    case "caption":
      return (
        <p className="note" style={{ textAlign: "left" }}>
          {block.text}
        </p>
      )
    case "spacer":
      return <div style={{ height: 12 }} />
    case "grid":
      return (
        <div className={`dgrid ${block.layout}`}>
          <BlockRenderer blocks={block.children} role={role} />
        </div>
      )
    case "panel": {
      // A panel holding only row lists goes edge-to-edge; anything else gets inner padding.
      const flush = block.children.every((c) => c.type === "rows")
      const body = <BlockRenderer blocks={block.children} role={role} />
      return (
        <div className="dp">
          <div className="dph">
            <h3>{block.title}</h3>
            {block.link && (
              <Link className="lnk" href={resolveLink(block.link, role)}>
                {block.link.label}
              </Link>
            )}
          </div>
          {flush ? body : <div className="dpb">{body}</div>}
        </div>
      )
    }
    case "rows":
      return <RowList items={block.items} />
    case "lines":
      return <LineList items={block.items} />
    case "bars":
      return <BarChart values={block.values} labels={block.labels} />
    case "progress":
      return (
        <>
          {(block.label || block.hint) && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 14,
                marginBottom: 8,
              }}
            >
              <span>{block.label}</span>
              <b>{block.hint}</b>
            </div>
          )}
          <div className="prg">
            <i style={{ width: `${block.value}%` }} />
          </div>
        </>
      )
    case "checklist":
      return (
        <div className="ticks" style={{ marginTop: 16, fontSize: 14 }}>
          {block.items.map((c) => (
            <div key={c.text} style={c.done ? undefined : { color: "#6b7893" }}>
              {c.done ? <Icons.check /> : <Icons.plus />}
              {c.text}
            </div>
          ))}
        </div>
      )
    case "text":
      return (
        <>
          <p
            className="mut"
            style={{
              fontSize: 14,
              marginTop: block.actions ? 12 : 0,
              marginBottom: 12,
            }}
          >
            {block.text}
          </p>
          {block.actions && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {block.actions.map((a) => (
                <ActionButton key={a.label} action={a} />
              ))}
            </div>
          )}
        </>
      )
    case "portfolio":
      return (
        <>
          <div className="port">
            {block.items.map((p, i) => {
              const [a, b] = coverAt(i)
              return (
                <div
                  key={p.title}
                  style={{ "--a": a, "--b": b } as React.CSSProperties}
                >
                  <b>{p.title}</b>
                  {p.text}
                </div>
              )
            })}
          </div>
          {block.action && (
            <p style={{ marginTop: 12 }}>
              <ActionButton action={block.action} />
            </p>
          )}
        </>
      )
    case "cards":
      return <CardGrid items={block.items} />
    case "kanban":
      return <KanbanBoard columns={block.columns} />
    case "legend":
      return (
        <div className="leg">
          {block.states.map((s) => (
            <StatusBadge key={s} status={s} />
          ))}
        </div>
      )
    case "chat":
      return (
        <ChatPanel
          people={block.people}
          messages={block.messages}
          peer={block.peer}
        />
      )
    case "toggles":
      return <ToggleList items={block.items} />
    case "table":
      return (
        <DataTable
          title={block.title}
          columns={block.columns}
          rows={block.rows}
          statusColumn={block.statusColumn}
          searchPlaceholder={block.searchPlaceholder}
          action={block.action}
        />
      )
    case "form":
      return (
        <ConfigForm
          title={block.title}
          fields={block.fields}
          submitLabel={block.submitLabel}
          note={block.note}
          onSubmit={block.onSubmit}
        />
      )
    case "messages":
      return <LiveMessages />
    case "empty":
      return (
        <EmptyPlaceholder style={{ boxShadow: "none", padding: 32 }}>
          <EmptyPlaceholder.Icon name="star" />
          <EmptyPlaceholder.Title>{block.title}</EmptyPlaceholder.Title>
          <EmptyPlaceholder.Description>{block.text}</EmptyPlaceholder.Description>
        </EmptyPlaceholder>
      )
    case "change-password":
      return <ChangePasswordForm />
  }
}
