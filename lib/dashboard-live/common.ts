/**
 * Shared building blocks for dashboard views: context, action wrappers, kanban/table helpers and text parsers for form fields.
 */

import {
  STATUS_TRANSITIONS,
  type ApplicationKind,
  type ApplicationStatus,
  type ApplicationView,
  type AuthUser,
  type LocationView,
  type Paged,
} from "@linkcraft/contracts"

import type { ReactNode } from "react"

import type { ActionDef, Block, DashboardRole, FieldDef, TableCell } from "@/types/dashboard"
import { placeOf } from "@/lib/utils"

let push: ((href: string) => void) | null = null

export const setNavigate = (fn: ((href: string) => void) | null) => {
  push = fn
}

export const navigate = (href: string) => {
  const url = new URL(href, window.location.href)
  if (!push || url.pathname === window.location.pathname) window.location.assign(url.href)
  else push(url.pathname + url.search)
}

export interface ViewCtx {
  user: AuthUser
  role: DashboardRole
  reload: () => void
}

export interface LiveView<D = unknown> {
  load: () => Promise<D>
  build: (data: D, ctx: ViewCtx) => Block[]
}

/** Registers a view. The cast keeps each view's data type private to the view. */
export const live = <D>(view: LiveView<D>): LiveView =>
  view as unknown as LiveView

/**
 * Loads the first pages of a paged endpoint as one list. The dashboard filters, searches and counts in the browser,
 * so one page of 20 rows would hide the rest. The cap keeps a huge list from flooding the API.
 */
export async function loadAll<T>(
  fetchPage: (page: number) => Promise<Paged<T>>,
  maxPages = 5
): Promise<Paged<T>> {
  const first = await fetchPage(1)
  const pages = Math.min(Math.ceil(first.total / first.pageSize), maxPages)
  const rest = await Promise.all(
    Array.from({ length: Math.max(pages - 1, 0) }, (_, i) => fetchPage(i + 2))
  )
  return { ...first, items: [first, ...rest].flatMap((p) => p.items) }
}

/** Says so when loadAll stopped at its cap. */
export const cappedNote = (page: Paged<unknown>): Block[] =>
  page.items.length < page.total
    ? [{ type: "caption", text: `Showing ${page.items.length} of ${page.total}.` }]
    : []

/** Job applications and project proposals as one list, newest first. Event work is listed on its own pages. */
export async function loadHiring(
  fetchPage: (query: { kind: ApplicationKind; page: number }) => Promise<Paged<ApplicationView>>,
  maxPages?: number
): Promise<Paged<ApplicationView>> {
  const [jobs, proposals] = await Promise.all(
    (["application", "proposal"] as const).map((kind) => loadAll((page) => fetchPage({ kind, page }), maxPages))
  )
  return {
    ...jobs,
    total: jobs.total + proposals.total,
    items: [...jobs.items, ...proposals.items].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  }
}

export const customView = (render: (ctx: ViewCtx) => ReactNode): LiveView =>
  live({
    load: async () => null,
    build: (_data: null, ctx) => [{ type: "custom", node: render(ctx) }],
  })

const FINAL: Record<ApplicationKind, string> = {
  application: "Hired",
  proposal: "Accepted",
  staff: "Confirmed",
}
const LABEL: Record<Exclude<ApplicationStatus, "hired">, string> = {
  applied: "Applied",
  shortlisted: "Shortlisted",
  in_conversation: "In conversation",
  rejected: "Rejected",
  withdrawn: "Withdrawn",
}
const MOVE: Record<string, string> = {
  shortlisted: "Shortlist",
  in_conversation: "Start conversation",
  rejected: "Reject",
}
const MOVE_FINAL: Record<ApplicationKind, string> = {
  application: "Hire",
  proposal: "Accept",
  staff: "Confirm",
}

export const statusLabel = (
  status: ApplicationStatus,
  kind: ApplicationKind
): string => (status === "hired" ? FINAL[kind] : LABEL[status])

export const fmtDate = (iso: string): string =>
  new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })

export const fmtDateTime = (iso: string): string =>
  new Date(iso).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  })

/** Local "YYYY-MM-DDTHH:mm", the format date inputs need. The first 10 characters are the local day. */
export const toDateTimeLocal = (iso: string): string => {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** The chosen day is included: applications close when it ends. `day` is "YYYY-MM-DD" in the user's own time zone. */
export const endOfDay = (day: string): Date => new Date(`${day}T23:59:59`)

/** An action that calls the API, then refreshes the view. */
export const act = (
  label: string,
  ctx: ViewCtx,
  run: () => Promise<unknown>,
  options: { message?: string; variant?: "light"; confirm?: string } = {}
): ActionDef => ({
  label,
  variant: options.variant,
  confirm: options.confirm,
  run: async () => {
    await run()
    ctx.reload()
    return options.message ?? `${label}: done`
  },
})

/** Country, state and city dropdowns, starting at the saved place of `row` when editing. */
export const locationField = (row?: LocationView | null): FieldDef => ({
  name: "location",
  label: "Location",
  type: "location",
  place: placeOf(row),
})

export const locationValues = (v: Record<string, string>): LocationView => ({
  country: v.country,
  state: v.state,
  city: v.city,
})

export const lines = (text = ""): string[] =>
  text
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)

export const pipes = (line: string): string[] =>
  line.split("|").map((p) => p.trim())

export const targetTitle = (a: ApplicationView): string =>
  a.target.roleName ? `${a.target.roleName} · ${a.target.title}` : a.target.title

export const targetHref = (a: ApplicationView): string | undefined =>
  a.target.type === "listing" ? `/opportunities/${a.target.id}` : undefined

export const cell = (text: string, sub?: string, href?: string): TableCell => ({
  text,
  sub,
  href,
})

export const messageAction = (
  applicationId: string,
  workspace: "member" | "freelancer" | "company" | "organizer",
  variant?: "light"
): ActionDef => ({
  label: "Message",
  variant,
  run: async () => {
    navigate(`/dashboard/${workspace}/messages?app=${applicationId}`)
  },
})

/** Buttons that move an application forward. Only the owner sees them. */
export function moveActions(
  a: ApplicationView,
  ctx: ViewCtx,
  setStatus: (id: string, status: string) => Promise<unknown>,
  workspace?: "company" | "organizer"
): ActionDef[] {
  const moves = STATUS_TRANSITIONS[a.status].map((next) =>
    act(
      next === "hired" ? MOVE_FINAL[a.kind] : MOVE[next],
      ctx,
      () => setStatus(a.id, next),
      {
        variant: next === "rejected" ? "light" : undefined,
        message: `${a.applicant.name}: ${statusLabel(next, a.kind)}`,
      }
    )
  )
  if (workspace && (a.status === "shortlisted" || a.status === "in_conversation")) {
    moves.push(messageAction(a.id, workspace, "light"))
  }
  return moves
}

const KANBAN_COLUMNS: ApplicationStatus[] = [
  "applied",
  "shortlisted",
  "in_conversation",
  "hired",
  "rejected",
]

export function kanban(
  apps: ApplicationView[],
  ctx: ViewCtx,
  setStatus: (id: string, status: string) => Promise<unknown>,
  workspace?: "company" | "organizer"
): Block {
  return {
    type: "kanban",
    columns: KANBAN_COLUMNS.map((status) => {
      const inColumn = apps.filter((a) => a.status === status)
      return {
        title: statusLabel(status, apps[0]?.kind ?? "application"),
        cards: inColumn.map((a) => [
          a.applicant.name,
          [targetTitle(a), a.note].filter(Boolean).join(" · "),
          [fmtDate(a.createdAt), a.contactPhone].filter(Boolean).join(" · "),
          moveActions(a, ctx, setStatus, workspace),
          a.applicant.slug ? `/freelancers/${a.applicant.slug}` : undefined,
        ]),
      }
    }),
  }
}
