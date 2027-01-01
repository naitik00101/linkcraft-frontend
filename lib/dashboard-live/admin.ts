/**
 * Admin console: verification queue, reports, audit log and lists of users/orgs/listings.
 * Builds live dashboard views for platform administrators to moderate content and verify organizations.
 */

import {
  type AdminUserView,
  type AuditView,
  type ContactMessageView,
  type EventStatus,
  type EventView,
  type ListingStatus,
  type ListingView,
  type AdminVerificationView,
  type OrgView,
  type Paged,
  type ReportView,
} from "@linkcraft/contracts"

import { crewCounts, trustLabel } from "@/lib/adapters"
import { api, type AdminStats } from "@/lib/api/domain"
import { fullPlace } from "@/lib/utils"
import { header } from "@/data/dashboard/helpers"

import { act, cappedNote, cell, fmtDate, fmtDateTime, live, loadAll, type LiveView, type ViewCtx } from "./common"

// Maps internal report status keys to human-readable labels shown in the admin table.
const REPORT_LABEL = { open: "Open report", resolved: "Resolved", dismissed: "Declined" } as const
const LISTING_LABEL: Record<ListingStatus, string> = { open: "Open", closed: "Closed", removed: "Removed" }
const EVENT_LABEL: Record<EventStatus, string> = { draft: "Draft", published: "Published", cancelled: "Cancelled" }
const REMOVE_CONFIRM: Record<ReportView["targetType"], string> = {
  listing: "Remove the reported listing from the site?",
  event: "Cancel the reported event? Its crew applicants will be notified.",
  profile: "Hide the reported profile from the public?",
  organization: "Remove the verified badge from the reported organization?",
}
const TARGET_LABEL: Record<ReportView["targetType"], string> = {
  listing: "Listing",
  event: "Event",
  profile: "Profile",
  organization: "Organization",
}
// Resolves clickable detail URLs for reportable target types when a public page exists.
const TARGET_HREF: Record<string, (id: string) => string | undefined> = {
  listing: (id) => `/opportunities/${id}`,
}

// Formats report items into table rows with moderation action buttons for open reports.
const reportRows = (items: ReportView[], ctx: ViewCtx) =>
  items.map((r) => [
    cell(`${TARGET_LABEL[r.targetType]}: ${r.targetTitle}`, r.reason, TARGET_HREF[r.targetType]?.(r.targetId)),
    r.reporterName,
    fmtDate(r.createdAt),
    REPORT_LABEL[r.status],
    {
      actions:
        r.status === "open"
          ? [
              act("Remove content", ctx, () => api.admin.resolve(r.id, "remove", "Removed"), {
                confirm: REMOVE_CONFIRM[r.targetType],
                message: "Content removed",
              }),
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
  load: () => loadAll((page) => api.admin.users({ page })),
  build: (page) => [
    header("Users"),
    {
      type: "table",
      title: `${page.total} users`,
      columns: ["Name", "Email", "Roles", "Email verified", "Joined"],
      rows: page.items.map((u) => [u.name, u.email, u.roles.join(", "), u.isEmailVerified ? "Verified" : "Unverified", fmtDate(u.createdAt)]),
    },
    ...cappedNote(page),
  ],
})

// Directory of all companies and event organizers with links to their public pages.
const orgs = live<Paged<OrgView>>({
  load: () => loadAll((page) => api.admin.orgsList({ page })),
  build: (page) => [
    header("Organizations"),
    {
      type: "table",
      title: `${page.total} organizations`,
      columns: ["Name", "Kind", "Location", "Trust"],
      statusColumn: 3,
      rows: page.items.map((o) => [
        cell(o.name, undefined, `/${o.kind === "company" ? "companies" : "organizers"}/${o.slug}`),
        o.kind,
        fullPlace(o),
        trustLabel(o.trust),
      ]),
    },
    ...cappedNote(page),
  ],
})

// All opportunity listings with quick-remove moderation for active items.
const listings = live<Paged<ListingView>>({
  load: () => loadAll((page) => api.admin.listings({ page })),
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
        LISTING_LABEL[l.status],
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
    ...cappedNote(page),
  ],
})

const reports = live<Paged<ReportView>>({
  load: () => loadAll((page) => api.admin.reports({ page })),
  build: (page, ctx) => [
    header("Reports"),
    {
      type: "table",
      title: `${page.total} reports`,
      columns: ["Target", "Reported by", "Date", "Status", ""],
      statusColumn: 3,
      rows: reportRows(page.items, ctx),
    },
    ...cappedNote(page),
  ],
})

// Filtered view showing only unresolved reports that still require an admin decision.
const moderation = live<Paged<ReportView>>({
  load: () => loadAll((page) => api.admin.reports({ status: "open", page })),
  build: (page, ctx) => [
    header("Moderation", "Open reports waiting for a decision."),
    page.items.length
      ? {
          type: "table",
          title: `${page.total} open`,
          columns: ["Target", "Reported by", "Date", "Status", ""],
          rows: reportRows(page.items, ctx),
        }
      : { type: "empty", title: "Queue is clear", text: "No open reports." },
    ...cappedNote(page),
  ],
})

// Queue of organizations requesting the Verified badge after submitting their details.
const verification = live<AdminVerificationView[]>({
  load: () => api.admin.verifications(),
  build: (queue, ctx) => [
    header("Verification", "Approve an organization only after its registration number matches the registered name."),
    queue.length
      ? {
          type: "table",
          title: `${queue.length} waiting`,
          columns: ["Organization", "Registered as", "Website", "Location", "Review phone", ""],
          rows: queue.map((o) => [
            cell(o.name, [o.kind, o.city].filter(Boolean).join(" · ")),
            o.verification ? cell(o.verification.legalName, o.verification.registrationId) : "Not provided",
            o.website ? { text: o.website, href: o.website } : "None",
            fullPlace(o),
            o.verification?.phone || "Not provided",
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

// Messages from the public contact form. Admins answer by email and tick them off here.
const support = live<Paged<ContactMessageView>>({
  load: () => loadAll((page) => api.admin.contactMessages({ page })),
  build: (page, ctx) => [
    header("Support inbox", "Messages from the contact page. Reply by email, then mark them as handled."),
    page.items.length
      ? {
          type: "table",
          title: `${page.total} messages`,
          columns: ["Message", "From", "Received", "Status", ""],
          statusColumn: 3,
          rows: page.items.map((m) => [
            cell(m.topic, m.message),
            cell(m.name, m.email),
            fmtDateTime(m.createdAt),
            m.status === "open" ? "Open" : "Handled",
            {
              actions:
                m.status === "open"
                  ? [act("Mark handled", ctx, () => api.admin.markHandled(m.id), { message: "Marked as handled" })]
                  : [],
            },
          ]),
        }
      : { type: "empty", title: "Inbox is empty", text: "Nobody has written to support yet." },
    ...cappedNote(page),
  ],
})

// Immutable log of admin moderation and verification actions for accountability.
const audit = live<Paged<AuditView>>({
  load: () => loadAll((page) => api.admin.audit({ page })),
  build: (page) => [
    header("Audit logs", "Every admin action is recorded here."),
    page.items.length
      ? {
          type: "table",
          title: `${page.total} entries`,
          columns: ["When", "Admin", "Action", "Target", "Note"],
          rows: page.items.map((a) => [fmtDateTime(a.createdAt), a.adminName, a.action, `${a.targetType} ${a.targetId.slice(-6)}`, a.note]),
        }
      : { type: "empty", title: "No admin actions yet", text: "Verifications, removals and report decisions show up here." },
    ...cappedNote(page),
  ],
})

const events = live<Paged<EventView>>({
  load: () => loadAll((page) => api.admin.events({ page })),
  build: (page, ctx) => [
    header("Events", "Every event on the site. Reports about an event appear under Reports."),
    page.items.length
      ? {
          type: "table",
          title: `${page.total} events`,
          columns: ["Event", "Organizer", "Date", "Location", "Crew hired", "Status", ""],
          statusColumn: 5,
          rows: page.items.map((e) => [
            cell(e.title, e.category, e.status === "draft" ? undefined : `/events/${e.slug}`),
            cell(e.org.name, undefined, `/organizers/${e.org.slug}`),
            fmtDate(e.startsAt),
            e.mode === "remote" ? "Remote" : fullPlace(e),
            `${crewCounts(e).hired} / ${e.capacity}`,
            EVENT_LABEL[e.status],
            {
              actions:
                e.status === "cancelled"
                  ? []
                  : [
                      act("Cancel", ctx, () => api.admin.cancelEvent(e.id), {
                        variant: "light",
                        confirm: `Cancel ${e.title}? Its crew applicants will be notified.`,
                        message: "Event cancelled",
                      }),
                    ],
            },
          ]),
        }
      : { type: "empty", title: "No events yet", text: "No organizer has created an event." },
    ...cappedNote(page),
  ],
})

const breakdown = <S extends string>(
  title: string,
  view: string,
  counts: Record<S, number>,
  label: (status: S) => string
) => ({
  type: "panel" as const,
  title,
  link: { label: "Open", view },
  children: [
    {
      type: "lines" as const,
      items: (Object.keys(counts) as S[]).map((s) => ({ title: label(s), aside: String(counts[s]) })),
    },
  ],
})

const analytics = live<AdminStats>({
  load: () => api.admin.stats(),
  build: (d) => [
    header("Analytics", "Live totals across the platform."),
    {
      type: "stats",
      items: [
        ["Users", String(d.users)],
        ["Organizations", String(Object.values(d.orgs).reduce((sum, n) => sum + n, 0))],
        ["Published events", String(d.events.published)],
        ["Open listings", String(d.listings.open)],
      ],
    },
    {
      type: "grid",
      layout: "c2",
      children: [
        breakdown("Events by status", "events", d.events, (s) => EVENT_LABEL[s]),
        breakdown("Listings by status", "listings", d.listings, (s) => LISTING_LABEL[s]),
        breakdown("Reports by status", "reports", d.reports, (s) => REPORT_LABEL[s]),
        breakdown("Organizations by trust", "orgs", d.orgs, trustLabel),
      ],
    },
  ],
})

// Registry mapping sidebar view keys to live admin view definitions.
export const adminViews: Record<string, LiveView> = {
  dashboard,
  users,
  orgs,
  listings,
  events,
  reports,
  verification,
  moderation,
  support,
  analytics,
  audit,
}
