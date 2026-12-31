"use client"

/**
 * Dashboard table with client-side text search and an optional status filter built from the column's values.
 */

import * as React from "react"
import Link from "next/link"

import type { ActionDef, TableCell } from "@/types/dashboard"
import { matchesAny } from "@/lib/utils"
import { Input } from "@/components/ui/input"
import { ActionButton } from "@/components/dashboard/action-button"
import { StatusBadge } from "@/components/dashboard/row-list"
import { EmptyPlaceholder } from "@/components/empty-placeholder"
import {
  CheckboxGroup,
  FilterGroup,
  FilterPanel,
  type Selection,
} from "@/components/listings/filter-panel"

interface DataTableProps {
  title: string
  columns: string[]
  rows: TableCell[][]
  statusColumn?: number
  searchPlaceholder?: string
  action?: ActionDef
}

// Flattens any cell type to plain text so search and status filtering work on every cell shape.
const cellText = (c: TableCell): string =>
  typeof c === "string" ? c : "text" in c ? `${c.text} ${c.sub ?? ""}` : ""

function Cell({ cell, isStatus }: { cell: TableCell; isStatus: boolean }) {
  if (typeof cell === "string")
    return isStatus ? <StatusBadge status={cell} /> : <>{cell}</>
  if ("progress" in cell)
    return (
      <div className="prg" style={{ width: 140 }}>
        <i style={{ width: `${cell.progress}%` }} />
      </div>
    )
  if ("actions" in cell)
    return (
      <span style={{ display: "inline-flex", gap: 6 }}>
        {cell.actions.map((a) => (
          <ActionButton key={a.label} action={a} />
        ))}
      </span>
    )
  return (
    <>
      {cell.href ? <Link href={cell.href}>{cell.text}</Link> : cell.text}
      {cell.sub && <small>{cell.sub}</small>}
    </>
  )
}

/** Searchable table with an optional status filter. Filtering happens on the client. */
export function DataTable({
  title,
  columns,
  rows,
  statusColumn,
  searchPlaceholder = "Search",
  action,
}: DataTableProps) {
  const [query, setQuery] = React.useState("")
  const [selection, setSelection] = React.useState<Selection>({})

  // Distinct status values (Set avoids duplicates) become the filter options.
  const statuses = React.useMemo(
    () =>
      statusColumn == null
        ? []
        : Array.from(
            new Set(rows.map((r) => cellText(r[statusColumn]).trim()))
          ),
    [rows, statusColumn]
  )

  const visible = rows.filter((r) => {
    const matchesQuery =
      !query ||
      r.map(cellText).join(" ").toLowerCase().includes(query.toLowerCase())
    const matchesStatus =
      statusColumn == null ||
      matchesAny(selection.status, cellText(r[statusColumn]).trim())
    return matchesQuery && matchesStatus
  })

  const table = (
    <div className="dp">
      <div className="dph">
        <h3>{title}</h3>
        <div className="dpa">
          <Input
            type="search"
            autoComplete="off"
            placeholder={searchPlaceholder}
            aria-label="Search table"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {action && <ActionButton action={action} />}
        </div>
      </div>
      <div className="tw">
        <table className="dt">
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c}>{c}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.map((r, i) => (
              <tr key={i}>
                {r.map((c, j) => (
                  <td key={j}>
                    <Cell cell={c} isStatus={j === statusColumn} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {visible.length === 0 && (
        <EmptyPlaceholder className="empty-sm">
          <EmptyPlaceholder.Icon name="search" />
          <EmptyPlaceholder.Title>No matches</EmptyPlaceholder.Title>
          <EmptyPlaceholder.Description>
            Try a different search or status.
          </EmptyPlaceholder.Description>
        </EmptyPlaceholder>
      )}
    </div>
  )

  if (statusColumn == null) return table

  return (
    <div className="xl">
      <FilterPanel onReset={() => setSelection({})}>
        <FilterGroup title="Status">
          <CheckboxGroup
            name="status"
            options={statuses.map((value) => ({ value }))}
            selection={selection}
            onSelectionChange={setSelection}
          />
        </FilterGroup>
      </FilterPanel>
      {table}
    </div>
  )
}
