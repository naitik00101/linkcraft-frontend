import type { IconName } from "@/components/icons"

export type DashboardRole =
  "member" | "freelancer" | "company" | "organizer" | "admin"

export interface DashboardNavItem {
  /** URL segment after /dashboard/<role>. The first item is the index view. */
  view: string
  title: string
  icon: IconName
}

export interface DashboardRoleConfig {
  role: DashboardRole
  label: string
  user: string
  /** Second line under the user's name: organization or role. */
  subtitle: string
  nav: DashboardNavItem[]
  notifications: { text: string; time: string }[]
  /** Shown above every view of this role. */
  banner?: { tone?: "warn"; text: string }
}

/** A button. With `run` it calls the API; without it, it only shows a toast. */
export interface ActionDef {
  label: string
  variant?: "light"
  /** Toast text when there is no `run`. */
  toast?: string
  /** Runs the action. Resolve with a message to show it, reject to show the error. */
  run?: () => Promise<string | void>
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
    /** Country → State → City picker; submits only the city name. */
    | "location"
  value?: string
  options?: string[]
  full?: boolean
}

export interface ToggleDef {
  label: string
  description?: string
  on?: boolean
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
        ][]
      }[]
    }
  | { type: "legend"; states: string[] }
  | {
      type: "chat"
      people: [name: string, detail: string][]
      messages: [fromMe: 0 | 1, text: string][]
      peer: string
    }
  | { type: "toggles"; items: ToggleDef[] }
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
    }
  | { type: "messages" }
  | { type: "empty"; title: string; text: string }
  | { type: "change-password" }

export type ViewDef = Block[]
