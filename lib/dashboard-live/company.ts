/**
 * Company dashboard: post opportunities, applicant kanban, hiring pipeline.
 * Provides live views for company accounts to manage listings, review applicants, and browse talent.
 */

import type { ApplicationView, ListingView, OrgView, Paged } from "@linkcraft/contracts"

import { CATEGORIES, CITIES } from "@/config/taxonomy"
import { api } from "@/lib/api/domain"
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
      header(org?.name ?? `Welcome, ${ctx.user.name.split(" ")[0]}`, "Your listings and applicants."),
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

// Opportunity creation form and table of existing listings; blocked until a company profile exists.
const post = live<{ org: OrgView | null; listings: ListingView[] }>({
  load: async () => {
    const [org, listings] = await Promise.all([api.orgs.mine("company"), api.listings.mine()])
    // console.debug("[company-post] loaded org and listings", { hasOrg: !!org, count: listings.length })
    return { org, listings }
  },
  build: ({ org, listings }, ctx) => [
    header("Post opportunity", "Jobs, projects and collaborations share one form."),
    ...(needsOrg("company", org) ?? [
      {
        type: "form" as const,
        title: "New opportunity",
        submitLabel: "Publish",
        fields: [
          { name: "type", label: "Type", type: "select" as const, options: ["job", "project", "collaboration"], value: "job" },
          { name: "title", label: "Title", required: true, full: true },
          { name: "description", label: "Description", type: "textarea" as const, required: true, full: true },
          { name: "mode", label: "Work mode", type: "select" as const, options: ["remote", "hybrid", "on-site"], value: "remote" },
          { name: "level", label: "Experience level", type: "select" as const, options: ["any", "entry", "mid", "senior"], value: "any" },
          { name: "category", label: "Category", type: "select" as const, options: [...CATEGORIES], value: CATEGORIES[0] },
          { name: "city", label: "City", type: "select" as const, options: ["", ...CITIES] },
          { name: "pay", label: "Pay" },
          { name: "deadline", label: "Apply by", type: "date" as const },
        ],
        onSubmit: async (v: Record<string, string>) => {
          // console.debug("[company-post] creating listing", { type: v.type, title: v.title })
          await api.listings.create({
            type: v.type as "job",
            title: v.title,
            description: v.description,
            mode: v.mode as "remote",
            level: v.level as "any",
            category: v.category,
            city: v.city,
            pay: v.pay,
            deadline: v.deadline ? new Date(v.deadline) : undefined,
          })
          ctx.reload()
          return "Published. It is live on Explore."
        },
      },
    ]),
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
  ],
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
      kanban(apps, ctx, api.applications.setStatus),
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
