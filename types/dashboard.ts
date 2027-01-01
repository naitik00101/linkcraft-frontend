import type { ReactNode } from "react"
import type { LocationView } from "@linkcraft/contracts"

import type { IconName } from "@/components/icons"

export type DashboardRole =
  "member" | "freelancer" | "company" | "organizer" | "admin"

export interface DashboardNavItem {
  /** URL segment after /dashboard/<role>. The first item is the index view. */
  view: string
  title: string
  icon: IconName
  section?: "tools" | "events" | "shared" | "account"
  hidden?: boolean
  href?: string
}

export interface DashboardRoleConfig {
  role: DashboardRole
  label: string
  nav: DashboardNavItem[]
  /** Shown above every view of this role. */
  banner?: { tone?: "warn"; text: string }
}

/** A button that calls the API. */
export interface ActionDef {
  label: string
  variant?: "light"
  /** Runs the action. Resolve with a message to show it, reject to show the error. */
  run: () => Promise<string | void>
  /** Ask before running. */
  confirm?: string
}

export interface LinkDef {
  label: string
  /** A dashboard view in the current role, or a full path. */
  view?: string
  href?: string
}

export type StatTuple = [label: string, value: string, note?: string]
export type RowTuple = [
  name: string,
  detail: string,
  status?: string,
  aside?: string,
]

export type TableCell =
  | string
  | { text: string; sub?: string; href?: string }
  | { progress: number }
  | { actions: ActionDef[] }

export interface CardDef {
  title: string
  subtitle: string
  /** Bold lead-in followed by plain text. */
  meta?: { strong?: string; text?: string }
  actions?: ActionDef[]
  status?: string
}

export interface FieldDef {
  name: string
  required?: boolean
  label: string
  type?:
    | "text"
    | "email"
    | "url"
    | "date"
    | "datetime-local"
    | "number"
    | "select"
    | "textarea"
    /** Country → State → City picker; starts at `place` and submits `country`, `state` and `city`. */
    | "location"
  value?: string
  place?: LocationView
  options?: string[]
  full?: boolean
}

export type Block =
  | { type: "header"; title: string; description?: string; action?: ActionDef }
  | { type: "stats"; items: StatTuple[] }
  | { type: "note"; text: string; tone?: "warn" }
  | { type: "caption"; text: string }
  | { type: "spacer" }
  | { type: "grid"; layout: "c2" | "e2"; children: Block[] }
  | { type: "panel"; title: string; link?: LinkDef; children: Block[] }
  | { type: "rows"; items: RowTuple[] }
  | {
      type: "lines"
      items: {
        title: string
        sub?: string
        status?: string
        aside?: string
        action?: ActionDef
      }[]
    }
  | { type: "bars"; values: number[]; labels: string[] }
  | { type: "progress"; value: number; label?: string; hint?: string }
  | { type: "checklist"; items: { text: string; done: boolean }[] }
  | { type: "text"; text: string; actions?: ActionDef[] }
  | {
      type: "portfolio"
      items: { title: string; text: string }[]
      action?: ActionDef
    }
  | { type: "cards"; items: CardDef[] }
  | {
      type: "kanban"
      columns: {
        title: string
        cards: [
          name: string,
          detail: string,
          when: string,
          actions?: ActionDef[],
          href?: string,
        ][]
      }[]
    }
  | { type: "legend"; states: string[] }
  | {
      type: "table"
      title: string
      columns: string[]
      rows: TableCell[][]
      /** Column index that holds a status badge and drives the filter. */
      statusColumn?: number
      searchPlaceholder?: string
      action?: ActionDef
    }
  | {
      type: "form"
      title: string
      fields: FieldDef[]
      submitLabel?: string
      note?: string
      /** Called with the form values. Reject to show the error under the form. */
      onSubmit?: (values: Record<string, string>) => Promise<string | void>
      /** Empty the form after a successful submit. For "create" forms, so a second click makes no copy. */
      resetOnSuccess?: boolean
    }
  | { type: "messages" }
  | { type: "empty"; title: string; text: string }
  | { type: "change-password" }
  | { type: "custom"; node: ReactNode }

export type ViewDef = Block[]
