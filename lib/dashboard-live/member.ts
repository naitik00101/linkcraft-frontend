/**
 * Member dashboard: overview, applications, event registrations, saved items, messages, notifications and settings.
 *
 * Each view is registered with `live({ load, build })`: `load` fetches the data from `api.*` and `build`
 * turns that data into declarative `Block[]` rendered by the shared dashboard shell.
 */

import {
  type ApplicationView,
  type EventView,
  type Paged,
  type RegistrationView,
  type SaveView,
  type OverviewResponse,
  SIGNUP_ROLES,
} from "@linkcraft/contracts"

import type { ActionDef, Block, TableCell } from "@/types/dashboard"
import { api } from "@/lib/api/domain"
import { displayName, firstName } from "@/lib/utils"
import { header } from "@/data/dashboard/helpers"

import {
  act,
  cell,
  comingSoon,
  fmtDate,
  live,
  messageAction,
  registrationStatusLabel,
  statusLabel,
  targetHref,
  targetTitle,
  type LiveView,
  type ViewCtx,
} from "./common"
import { profileView } from "./profile"

// Registration record enriched with its parent event details (returned by /me/registrations).
type Registration = RegistrationView & { event: EventView }

/**
 * Shared applications table used by both the member and freelancer dashboards.
 * Shows a Withdraw button when the application is still active (applied, shortlisted, or in conversation).
 */
export function applicationsTable(
  title: string,
  apps: ApplicationView[],
  ctx: ViewCtx,
  withdrawable = true,
  workspace: "member" | "freelancer" = "member"
): Block {
  return {
    type: "table",
    title,
    columns: ["Opportunity", "Organization", "Applied", "Status", ""],
    statusColumn: 3,
    searchPlaceholder: "Search applications",
    rows: apps.map((a): TableCell[] => {
      const actions: ActionDef[] = []
      if (a.status === "shortlisted" || a.status === "in_conversation") {
        actions.push(messageAction(a.id, workspace))
      }
      if (withdrawable && ["applied", "shortlisted", "in_conversation"].includes(a.status)) {
        actions.push(
          act("Withdraw", ctx, () => api.applications.withdraw(a.id), {
            variant: "light",
            confirm: "Withdraw this application?",
            message: "Application withdrawn",
          })
        )
      }
      return [
        cell(targetTitle(a), a.kind === "proposal" ? "Proposal" : a.kind === "staff" ? "Event staff" : "Application", targetHref(a)),
        a.orgName,
        fmtDate(a.createdAt),
        statusLabel(a.status, a.kind),
        { actions },
      ]
    }),
  }
}

// Formats registrations into compact 4-column summary rows for the overview panel.
function registrationRows(regs: Registration[]) {
  return regs.map((r): [string, string, string, string] => [
    r.event.title,
    `${fmtDate(r.event.startsAt)} · ${r.event.city || "Online"}`,
    registrationStatusLabel(r.status),
    "",
  ])
}

interface MemberDashboardData {
  overview: OverviewResponse
  apps: Paged<ApplicationView>
  regs: Registration[]
}

// Overview: fetches summary counts, recent applications, and event registrations in parallel.
const dashboard = live<MemberDashboardData>({
  load: async () => {
    // console.debug("[member] loading overview, applications, and registrations")
    const [overview, apps, regs] = await Promise.all([
      api.engagement.overview(),
      api.applications.mine(),
      api.events.myRegistrations(),
    ])
    return { overview, apps, regs }
  },
  build: ({ overview, apps, regs }, ctx) => {
    const c = overview.counts
    return [
      header(`Welcome back, ${firstName(ctx.user)}`, "Your applications, events and saved items."),
      {
        type: "stats",
        items: [
          ["Applications sent", String(c.sent)],
          ["Shortlisted or talking", String(c.shortlisted)],
          ["Saved", String(c.saved)],
          ["Unread alerts", String(c.unread)],
        ],
      },
      {
        type: "grid",
        layout: "e2",
        children: [
          {
            type: "panel",
            title: "Recent applications",
            link: { label: "View all", view: "applications" },
            children: [
              apps.items.length
                ? {
                    type: "rows",
                    items: apps.items.slice(0, 5).map((a) => [
                      targetTitle(a),
                      a.orgName,
                      statusLabel(a.status, a.kind),
                      fmtDate(a.createdAt),
                    ]),
                  }
                : { type: "text", text: "You have not applied to anything yet. Explore opportunities to get started." },
            ],
          },
          {
            type: "panel",
            title: "My events",
            link: { label: "View all", view: "events" },
            children: [
              regs.length
                ? { type: "rows", items: registrationRows(regs).slice(0, 5) }
                : { type: "text", text: "No event registrations yet." },
            ],
          },
        ],
      },
    ]
  },
})

// Full applications list with search and withdraw actions.
const applications = live<Paged<ApplicationView>>({
  load: () => api.applications.mine(),
  build: (page, ctx) => [
    header("Applications", "Everything you applied to. Status changes also arrive as alerts and emails."),
    applicationsTable("Your applications", page.items, ctx),
  ],
})

// Events the member registered for, with a per-row button to cancel the registration.
const events = live<Registration[]>({
  load: async () => {
    // console.debug("[member] loading my event registrations")
    return api.events.myRegistrations()
  },
  build: (regs, ctx) => [
    header("My events", "Events you registered for with this account's email."),
    {
      type: "table",
      title: "Registrations",
      columns: ["Event", "When", "City", "Status", ""],
      statusColumn: 3,
      rows: regs.map((r) => [
        cell(r.event.title, r.event.org.name, `/events/${r.event.slug}`),
        fmtDate(r.event.startsAt),
        r.event.city || "Online",
        registrationStatusLabel(r.status),
        {
          actions:
            r.status !== "cancelled"
              ? [
                  act(
                    "Cancel registration",
                    ctx,
                    () => api.events.cancelRegistration(r.event.id, r.id),
                    {
                      variant: "light",
                      confirm: "Cancel this registration?",
                      message: "Registration cancelled",
                    }
                  ),
                ]
              : [],
        },
      ]),
    },
  ],
})

// Bookmarked opportunities, events, and freelancers with quick unsave actions.
const saved = live<SaveView[]>({
  load: () => api.engagement.saves(),
  build: (items, ctx) => [
    header("Saved", "Opportunities, events and freelancers you bookmarked."),
    {
      type: "table",
      title: "Saved items",
      columns: ["Item", "Type", "Details", ""],
      rows: items.map((s) => [
        cell(s.title, undefined, s.href),
        s.targetType,
        s.subtitle,
        {
          actions: [
            act("Remove", ctx, () => api.engagement.unsave({ targetType: s.targetType, targetId: s.targetId }), {
              variant: "light",
              message: "Removed from saved",
            }),
          ],
        },
      ]),
    },
  ],
})

const messages = live({
  load: async () => null,
  build: () => [header("Messages", "Conversations tied to your applications."), { type: "messages" }],
})

// Account settings, workspace role switcher, and password change form (reused across roles).
export const settings = live({
  load: async () => null,
  build: (_data, ctx): Block[] => {
    const missing = SIGNUP_ROLES.filter((r) => !ctx.user.roles.includes(r))
    return [
      header("Settings"),
      {
        type: "grid",
        layout: "e2",
        children: [
          {
            type: "panel",
            title: "Account",
            children: [
              {
                type: "rows",
                items: [
                  [displayName(ctx.user), ctx.user.email, ctx.user.isEmailVerified ? "Verified" : "Unverified"],
                  ...ctx.user.roles.map((r): [string, string] => [r, "Workspace"]),
                ],
              },
            ],
          },
          {
            type: "panel",
            title: "Add a role",
            children: [
              missing.length
                ? {
                    type: "text",
                    text: "One account, many roles. Each role adds a workspace.",
                    actions: missing.map((role) =>
                      act(`Add ${role}`, ctx, async () => {
                        await api.profiles.addRole(role)
                        window.location.reload()
                      }, { variant: "light", message: `${role} added` })
                    ),
                  }
                : { type: "text", text: "You already have every role." },
            ],
          },
        ],
      },
      { type: "change-password" },
    ]
  },
})

export const memberViews: Record<string, LiveView> = {
  dashboard,
  profile: profileView("Profile"),
  applications,
  events,
  connections: comingSoon("Connections"),
  messages,
  saved,
  settings,
}

export { messages as messagesView, settings as settingsView }
