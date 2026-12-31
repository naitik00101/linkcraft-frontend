import {
  CloseListingSchema,
  ListingBodySchema,
  UpdateListingSchema,
  type ApplicationView,
  type ListingStatus,
  type ListingView,
  type OrgView,
} from "@linkcraft/contracts"
import { createElement } from "react"

import type { ActionDef, Block, FieldDef } from "@/types/dashboard"
import { CATEGORIES } from "@/config/taxonomy"
import { api } from "@/lib/api/domain"
import { shortPlace } from "@/lib/utils"
import { header } from "@/data/dashboard/helpers"
import { CompanyHome } from "@/components/dashboard/homes/company-home"
import { TalentView } from "@/components/dashboard/talent/talent-view"
import { ListingFilter } from "@/components/dashboard/company/listing-filter"

import { cell, customView, endOfDay, kanban, live, locationField, toDateTimeLocal, type LiveView, type ViewCtx } from "./common"
import { needsOrg, orgView, parse } from "./org"

const BASE = "/dashboard/company"

const STATUS: Record<ListingStatus, string> = { open: "Open", closed: "Closed", removed: "Removed" }

const param = (name: string): string | null =>
  typeof window !== "undefined" ? new URLSearchParams(window.location.search).get(name) : null

const go = (href: string): ActionDef["run"] => async () => {
  window.location.assign(href)
}

const clearParams = (ctx: ViewCtx) => {
  window.history.replaceState(null, "", `${BASE}/opportunities`)
  ctx.reload()
}

const allReceived = async (query: Record<string, string> = {}): Promise<ApplicationView[]> => {
  const first = await api.applications.received(query)
  const pages = Math.ceil(first.total / first.pageSize)
  const rest = await Promise.all(
    Array.from({ length: Math.max(0, pages - 1) }, (_, i) => api.applications.received({ ...query, page: i + 2 }))
  )
  return [first, ...rest].flatMap((p) => p.items).filter((a) => a.target.type === "listing")
}

const listingFields = (editing?: ListingView): FieldDef[] => [
  { name: "type", label: "Type", type: "select", options: ["job", "project", "collaboration"], value: editing?.type ?? "job" },
  { name: "title", label: "Title", required: true, full: true, value: editing?.title ?? "" },
  { name: "description", label: "Description", type: "textarea", required: true, full: true, value: editing?.description ?? "" },
  { name: "mode", label: "Work mode", type: "select", options: ["remote", "hybrid", "on-site"], value: editing?.mode ?? "remote" },
  { name: "level", label: "Experience level", type: "select", options: ["any", "entry", "mid", "senior"], value: editing?.level ?? "any" },
  {
    name: "category",
    label: "Category",
    type: "select",
    options: Array.from(new Set([...CATEGORIES, ...(editing?.category ? [editing.category] : [])])),
    value: editing?.category ?? CATEGORIES[0],
  },
  locationField(editing),
  { name: "pay", label: "Pay", value: editing?.pay ?? "" },
  { name: "deadline", label: "Apply by", type: "date", value: editing?.deadline ? toDateTimeLocal(editing.deadline).slice(0, 10) : "" },
]

// Empty means no deadline; null also clears a saved one.
const listingInput = (v: Record<string, string>) => ({ ...v, deadline: v.deadline ? endOfDay(v.deadline) : null })

const listingMeta = (l: ListingView): string =>
  [l.type, l.mode, shortPlace(l), l.level === "any" ? "Any level" : l.level].filter(Boolean).join(" · ")

const rowActions = (l: ListingView): ActionDef[] => {
  if (l.status === "removed") return []
  const view = { label: "View", variant: "light" as const, run: go(`/opportunities/${l.id}`) }
  if (l.status === "closed") return [view]
  return [
    { label: "Edit", variant: "light", run: go(`${BASE}/opportunities?edit=${l.id}`) },
    { label: "Close", variant: "light", run: go(`${BASE}/opportunities?close=${l.id}`) },
  ]
}

const editPanel = (listings: ListingView[], ctx: ViewCtx): Block[] => {
  const byId = new Map(listings.map((l) => [l.id, l]))
  const editing = byId.get(param("edit") ?? "")
  const closing = byId.get(param("close") ?? "")
  if (editing)
    return [
      {
        type: "panel",
        title: `Editing: ${editing.title}`,
        link: { label: "Cancel", href: `${BASE}/opportunities` },
        children: [
          {
            type: "form",
            title: "Edit opportunity",
            submitLabel: "Save changes",
            fields: listingFields(editing),
            onSubmit: async (v) => {
              await api.listings.update(editing.id, parse(UpdateListingSchema, listingInput(v)))
              clearParams(ctx)
              return "Opportunity updated."
            },
          },
        ],
      },
      { type: "spacer" },
    ]
  if (closing?.status === "open")
    return [
      {
        type: "panel",
        title: `Close: ${closing.title}`,
        link: { label: "Cancel", href: `${BASE}/opportunities` },
        children: [
          {
            type: "form",
            title: "Close opportunity",
            submitLabel: "Close opportunity",
            note: "Nobody can apply after this. Applicants already in your pipeline stay there.",
            fields: [{ name: "reason", label: "Reason", full: true, value: "" }],
            onSubmit: async (v) => {
              const { reason } = parse(CloseListingSchema, v)
              await api.listings.close(closing.id, reason)
              clearParams(ctx)
              return "Opportunity closed."
            },
          },
        ],
      },
      { type: "spacer" },
    ]
  return []
}

const opportunities = live<{ org: OrgView | null; listings: ListingView[]; fresh: ApplicationView[] }>({
  load: async () => {
    const [org, listings, fresh] = await Promise.all([
      api.orgs.mine("company"),
      api.listings.mine(),
      allReceived({ status: "applied" }),
    ])
    return { org, listings, fresh }
  },
  build: ({ org, listings, fresh }, ctx) => {
    const missing = needsOrg("company", org)
    if (missing) return missing
    const newCount = new Map<string, number>()
    for (const a of fresh) newCount.set(a.target.id, (newCount.get(a.target.id) ?? 0) + 1)
    const open = listings.filter((l) => l.status === "open").length
    return [
      {
        type: "header",
        title: "Opportunities",
        description: "Everything you posted: open, closed and removed.",
        action: { label: "Post opportunity", run: go(`${BASE}/post`) },
      },
      {
        type: "stats",
        items: [
          ["Open opportunities", String(open), `${listings.length - open} closed or removed`],
          ["New applicants", String(fresh.length)],
        ],
      },
      ...editPanel(listings, ctx),
      listings.length
        ? {
            type: "table",
            title: "Your opportunities",
            columns: ["Title", "Applicants", "Status", ""],
            statusColumn: 2,
            searchPlaceholder: "Search opportunities",
            rows: listings.map((l) => {
              const total = l.applicantCount ?? 0
              const added = newCount.get(l.id) ?? 0
              return [
                cell(l.title, listingMeta(l), `/opportunities/${l.id}`),
                added ? `${total} · ${added} new` : String(total),
                STATUS[l.status],
                { actions: rowActions(l) },
              ]
            }),
          }
        : { type: "empty", title: "No opportunities yet", text: "Post a job, project or collaboration to start receiving applicants." },
    ]
  },
})

const post = live<OrgView | null>({
  load: () => api.orgs.mine("company"),
  build: (org) =>
    needsOrg("company", org) ?? [
      header("Post opportunity", "Jobs, projects and collaborations share one form."),
      {
        type: "form",
        title: "New opportunity",
        submitLabel: "Publish",
        fields: listingFields(),
        onSubmit: async (v) => {
          await api.listings.create(parse(ListingBodySchema, listingInput(v)))
          window.location.assign(`${BASE}/opportunities`)
          return "Published. It is live on Explore."
        },
      },
    ],
})

const applications = live<{ listings: ListingView[]; apps: ApplicationView[] }>({
  load: async () => {
    const [listings, apps] = await Promise.all([api.listings.mine(), allReceived()])
    return { listings, apps }
  },
  build: ({ listings, apps }, ctx) => {
    const selected = param("listing") ?? ""
    const shown = selected ? apps.filter((a) => a.target.id === selected) : apps
    return [
      header("Applicants", "Move applicants forward. They get an alert and an email on every change."),
      ...(listings.length > 1
        ? [{ type: "custom" as const, node: createElement(ListingFilter, { listings, value: selected, onChange: ctx.reload }) }]
        : []),
      shown.length
        ? kanban(shown, ctx, api.applications.setStatus, "company")
        : {
            type: "empty",
            title: "No applicants yet",
            text: listings.length ? "New applicants show up here." : "Post an opportunity to start receiving applicants.",
          },
    ]
  },
})

export const companyViews: Record<string, LiveView> = {
  dashboard: customView((ctx) => createElement(CompanyHome, { user: ctx.user })),
  profile: orgView("company"),
  opportunities,
  applications,
  talent: customView((ctx) => createElement(TalentView, { user: ctx.user })),
  post,
}
