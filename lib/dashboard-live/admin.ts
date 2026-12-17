/**
 * Admin console: verification queue, reports, audit log and lists of users/orgs/listings.
 * Builds live dashboard views for platform administrators to moderate content and verify organizations.
 */

import type {
  AdminUserView,
  AuditView,
  ListingView,
  OrgView,
  Paged,
  ReportView,
} from "@linkcraft/contracts"

import { trustLabel } from "@/lib/adapters"
import { api } from "@/lib/api/domain"
import { header } from "@/data/dashboard/helpers"

import { act, cell, comingSoon, fmtDate, fmtDateTime, live, type LiveView, type ViewCtx } from "./common"

// Maps internal report status keys to human-readable labels shown in the admin table.
const REPORT_LABEL = { open: "Open report", resolved: "Resolved", dismissed: "Declined" } as const
// Resolves clickable detail URLs for reportable target types when a public page exists.
const TARGET_HREF: Record<string, (id: string) => string | undefined> = {
  listing: (id) => `/opportunities/${id}`,
}

// Formats report items into table rows with moderation action buttons for open reports.
const reportRows = (items: ReportView[], ctx: ViewCtx, removable: boolean) =>
  items.map((r) => [
    cell(`${r.targetType} ${r.targetId.slice(-6)}`, r.reason, TARGET_HREF[r.targetType]?.(r.targetId)),
    r.reporterName,
    fmtDate(r.createdAt),
    REPORT_LABEL[r.status],
    {
      actions:
        r.status === "open"
          ? [
              ...(removable
                ? [
                    act("Remove content", ctx, () => api.admin.resolve(r.id, "remove", "Removed"), {
                      confirm: "Remove the reported content?",
                      message: "Content removed",
                    }),
                  ]
                : []),
              act("Resolve", ctx, () => api.admin.resolve(r.id, "resolve", "Reviewed"), { variant: "light", message: "Resolved" }),
              act("Dismiss", ctx, () => api.admin.resolve(r.id, "dismiss", "No action needed"), { variant: "light", message: "Dismissed" }),
            ]
          : [],
    },
  ])

// High-level platform counts for the admin landing view.
const dashboard = live<Record<string, number>>({
  load: () => api.admin.overview(),
  build: (c) => [
    header("Admin overview"),
    {
      type: "stats",
      items: [
        ["Open reports", String(c.openReports)],
        ["Awaiting verification", String(c.pending)],
        ["Users", String(c.users)],
        ["Open listings", String(c.listings)],
      ],
    },
  ],
})

// Paginated directory of all registered users and their verification state.
const users = live<Paged<AdminUserView>>({
  load: () => api.admin.users(),
  build: (page) => [
    header("Users"),
    {
      type: "table",
      title: `${page.total} users`,
      columns: ["Name", "Email", "Roles", "Email verified", "Joined"],
      rows: page.items.map((u) => [u.name, u.email, u.roles.join(", "), u.isEmailVerified ? "Verified" : "Unverified", fmtDate(u.createdAt)]),
    },
  ],
})

// Directory of all companies and event organizers with links to their public pages.
const orgs = live<Paged<OrgView>>({
  load: () => api.admin.orgsList(),
  build: (page) => [
    header("Organizations"),
    {
      type: "table",
      title: `${page.total} organizations`,
      columns: ["Name", "Kind", "City", "Trust"],
      statusColumn: 3,
      rows: page.items.map((o) => [
        cell(o.name, undefined, `/${o.kind === "company" ? "companies" : "organizers"}/${o.slug}`),
        o.kind,
        o.city,
        trustLabel(o.trust),
      ]),
    },
  ],
})

// All opportunity listings with quick-remove moderation for active items.
const listings = live<Paged<ListingView>>({
  load: () => api.admin.listings(),
  build: (page, ctx) => [
    header("Listings"),
    {
      type: "table",
      title: `${page.total} listings`,
      columns: ["Listing", "Company", "Type", "Status", ""],
      statusColumn: 3,
      rows: page.items.map((l) => [
        cell(l.title, undefined, `/opportunities/${l.id}`),
        l.org.name,
        l.type,
        l.status === "open" ? "Open" : l.status === "closed" ? "Closed" : "Removed",
        {
          actions:
            l.status === "removed"
              ? []
              : [
                  act("Remove", ctx, () => api.admin.removeListing(l.id), {
                    variant: "light",
                    confirm: "Remove this listing from the site?",
                    message: "Listing removed",
                  }),
                ],
        },
      ]),
    },
  ],
})

const reports = live<Paged<ReportView>>({
  load: () => api.admin.reports(),
  build: (page, ctx) => [
    header("Reports"),
    {
      type: "table",
      title: `${page.total} reports`,
      columns: ["Target", "Reported by", "Date", "Status", ""],
      statusColumn: 3,
      rows: reportRows(page.items, ctx, true),
    },
  ],
})

// Filtered view showing only unresolved reports that still require an admin decision.
const moderation = live<Paged<ReportView>>({
  load: () => api.admin.reports({ status: "open" }),
  build: (page, ctx) => [
    header("Moderation", "Open reports waiting for a decision."),
    page.items.length
      ? {
          type: "table",
          title: `${page.total} open`,
          columns: ["Target", "Reported by", "Date", "Status", ""],
          rows: reportRows(page.items, ctx, true),
        }
      : { type: "empty", title: "Queue is clear", text: "No open reports." },
  ],
})

// Queue of organizations requesting the Verified badge after submitting their details.
const verification = live<OrgView[]>({
  load: () => api.admin.verifications(),
  build: (queue, ctx) => [
    header("Verification", "Approve an organization only after checking its website and details."),
    queue.length
      ? {
          type: "table",
          title: `${queue.length} waiting`,
          columns: ["Organization", "Kind", "Website", "City", ""],
          rows: queue.map((o) => [
            o.name,
            o.kind,
            o.website ? { text: o.website, href: o.website } : "None",
            o.city,
            {
              actions: [
                act("Verify", ctx, () => api.admin.verify(o.id), { message: `${o.name} verified` }),
                act("Reject", ctx, () => api.admin.reject(o.id), { variant: "light", message: "Rejected" }),
              ],
            },
          ]),
        }
      : { type: "empty", title: "Nothing waiting", text: "No organization has asked for review." },
  ],
})

// Immutable log of admin moderation and verification actions for accountability.
const audit = live<Paged<AuditView>>({
  load: () => api.admin.audit(),
  build: (page) => [
    header("Audit logs", "Every admin action is recorded here."),
    {
      type: "table",
      title: `${page.total} entries`,
      columns: ["When", "Admin", "Action", "Target", "Note"],
      rows: page.items.map((a) => [fmtDateTime(a.createdAt), a.adminName, a.action, `${a.targetType} ${a.targetId.slice(-6)}`, a.note]),
    },
  ],
})

// Registry mapping sidebar view keys to live admin view definitions.
export const adminViews: Record<string, LiveView> = {
  dashboard,
  users,
  orgs,
  listings,
  events: comingSoon("Events"),
  reports,
  verification,
  moderation,
  analytics: comingSoon("Analytics"),
  audit,
}
