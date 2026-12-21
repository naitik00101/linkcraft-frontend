/**
 * Company dashboard: post opportunities, applicant kanban, hiring pipeline.
 * Provides live views for company accounts to manage listings, review applicants, and browse talent.
 */

import type { ApplicationView, ListingBodyDto, ListingView, OrgView, Paged } from "@linkcraft/contracts"

import type { Block, FieldDef } from "@/types/dashboard"
import { CATEGORIES, CITIES } from "@/config/taxonomy"
import { api } from "@/lib/api/domain"
import { firstName } from "@/lib/utils"
import { header } from "@/data/dashboard/helpers"

import { act, cell, comingSoon, fmtDate, kanban, live, type LiveView } from "./common"
import { messagesView, settingsView } from "./member"
import { needsOrg, orgView } from "./org"

interface CompanyData {
  org: OrgView | null
  listings: ListingView[]
  received: Paged<ApplicationView>
}

// Fetches the company's org profile, posted listings, and received applications in parallel for the overview.
const load = async (): Promise<CompanyData> => {
  const [org, listings, received] = await Promise.all([
    api.orgs.mine("company"),
    api.listings.mine(),
    api.applications.received(),
  ])
  // console.debug("[company-dashboard] loaded overview data", { hasOrg: !!org, listings: listings.length, received: received.total })
  return { org, listings, received }
}

// Company overview showing key hiring metrics and the 5 most recent applicants.
const dashboard = live<CompanyData>({
  load,
  build: ({ org, listings, received }, ctx) => {
    const open = listings.filter((l) => l.status === "open")
    return [
      header(org?.name ?? `Welcome, ${firstName(ctx.user)}`, "Your listings and applicants."),
      ...(org ? [] : needsOrg("company", org)!.slice(1)),
      {
        type: "stats",
        items: [
          ["Open listings", String(open.length)],
          ["Applicants", String(received.total)],
          ["Shortlisted", String(received.items.filter((a) => a.status === "shortlisted").length)],
          ["Hired", String(received.items.filter((a) => a.status === "hired").length)],
        ],
      },
      {
        type: "panel",
        title: "Latest applicants",
        link: { label: "View all", view: "applications" },
        children: [
          received.items.length
            ? {
                type: "rows",
                items: received.items.slice(0, 5).map((a) => [a.applicant.name, a.target.title, a.status, fmtDate(a.createdAt)]),
              }
            : { type: "text", text: "No applicants yet. Post an opportunity to start receiving them." },
        ],
      },
    ]
  },
})

const readEditId = (): string | null =>
  typeof window !== "undefined"
    ? new URLSearchParams(window.location.search).get("edit")
    : null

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
  {
    name: "city",
    label: "City",
    type: "select",
    options: Array.from(new Set(["", ...CITIES, ...(editing?.city ? [editing.city] : [])])),
    value: editing?.city ?? "",
  },
  { name: "pay", label: "Pay", value: editing?.pay ?? "" },
  { name: "deadline", label: "Apply by", type: "date", value: editing?.deadline ? editing.deadline.slice(0, 10) : "" },
]

const toListingPayload = (v: Record<string, string>): ListingBodyDto => ({
  type: v.type as ListingBodyDto["type"],
  title: v.title,
  description: v.description,
  mode: v.mode as ListingBodyDto["mode"],
  level: v.level as ListingBodyDto["level"],
  category: v.category,
  city: v.city,
  pay: v.pay,
  deadline: v.deadline ? new Date(v.deadline) : undefined,
})

// Opportunity creation form and table of existing listings; blocked until a company profile exists.
const post = live<{ org: OrgView | null; listings: ListingView[] }>({
  load: async () => {
    const [org, listings] = await Promise.all([api.orgs.mine("company"), api.listings.mine()])
    // console.debug("[company-post] loaded org and listings", { hasOrg: !!org, count: listings.length })
    return { org, listings }
  },
  build: ({ org, listings }, ctx) => {
    const editId = readEditId()
    const editing = editId ? listings.find((l) => l.id === editId) : undefined
    const formBlocks: Block[] = editing
      ? [
          {
            type: "panel",
            title: `Editing: ${editing.title}`,
            link: { label: "Cancel edit", href: "/dashboard/company/post" },
            children: [
              {
                type: "form",
                title: "Edit opportunity",
                submitLabel: "Save changes",
                fields: listingFields(editing),
                onSubmit: async (v) => {
                  await api.listings.update(editing.id, toListingPayload(v))
                  window.history.replaceState(null, "", "/dashboard/company/post")
                  ctx.reload()
                  return "Listing updated."
                },
              },
            ],
          },
        ]
      : [
          {
            type: "form",
            title: "New opportunity",
            submitLabel: "Publish",
            fields: listingFields(),
            onSubmit: async (v) => {
              await api.listings.create(toListingPayload(v))
              ctx.reload()
              return "Published. It is live on Explore."
            },
          },
        ]
    return [
      header("Post opportunity", "Jobs, projects and collaborations share one form."),
      ...(needsOrg("company", org) ?? formBlocks),
      { type: "spacer" },
      {
        type: "table",
        title: "Your listings",
        columns: ["Listing", "Type", "Applicants", "Status", ""],
        statusColumn: 3,
        rows: listings.map((l) => [
          cell(l.title, l.category, `/opportunities/${l.id}`),
          l.type,
          String(l.applicantCount ?? 0),
          l.status === "open" ? "Open" : "Closed",
          {
            actions:
              l.status === "open"
                ? [
                    {
                      label: "Edit",
                      variant: "light",
                      run: async () => {
                        window.location.assign(`/dashboard/company/post?edit=${l.id}`)
                      },
                    },
                    act("Close", ctx, () => api.listings.close(l.id, "Position filled"), {
                      variant: "light",
                      confirm: "Close this listing? Nobody can apply after this.",
                      message: "Listing closed",
                    }),
                  ]
                : [],
          },
        ]),
      },
    ]
  },
})

// Kanban board of incoming job/project applicants, excluding event staff applications.
const applications = live<Paged<ApplicationView>>({
  load: () => api.applications.received({ kind: undefined }),
  build: (page, ctx) => {
    const apps = page.items.filter((a) => a.kind !== "staff")
    // console.debug("[company-applications] filtered non-staff applications", { total: page.items.length, shown: apps.length })
    return [
      header("Applications", "Move applicants forward. They get an alert and an email on every change."),
      {
        type: "legend",
        states: ["Applied", "Shortlisted", "In conversation", "Hired", "Rejected"],
      },
      kanban(apps, ctx, api.applications.setStatus, "company"),
    ]
  },
})

// Searchable table of freelancers who have made their profiles public.
const talent = live({
  load: () => api.profiles.freelancers({}),
  build: (page: Awaited<ReturnType<typeof api.profiles.freelancers>>) => [
    header("Find talent", "Freelancers who published a profile."),
    {
      type: "table",
      title: "Freelancers",
      columns: ["Name", "Headline", "City", "Availability"],
      rows: page.items.map((p) => [cell(p.name, undefined, `/freelancers/${p.slug}`), p.headline, p.city, p.availability]),
    },
  ],
})

// Registry mapping company sidebar keys to their live dashboard views.
export const companyViews: Record<string, LiveView> = {
  dashboard,
  profile: orgView("company"),
  post,
  applications,
  talent,
  team: comingSoon("Team"),
  messages: messagesView,
  analytics: comingSoon("Analytics"),
  settings: settingsView,
}
