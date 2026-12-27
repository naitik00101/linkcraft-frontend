import {
  WITHDRAWABLE_STATUSES,
  type ApplicationView,
  type EventView,
  type Paged,
  type RegistrationView,
  type SaveTarget,
  type SaveView,
} from "@linkcraft/contracts"

import type { ActionDef, Block, TableCell } from "@/types/dashboard"
import { api } from "@/lib/api/domain"
import { header } from "@/data/dashboard/helpers"

import {
  act,
  cell,
  customView,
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
import { createElement } from "react"
import { MemberHome } from "@/components/dashboard/homes/member-home"
import { JobsView } from "@/components/dashboard/member/jobs-view"
import { CrewRoles } from "@/components/dashboard/member/crew-roles"

type Registration = RegistrationView & { event: EventView }

const SAVE_LABEL: Record<SaveTarget, string> = {
  listing: "Opportunity",
  event: "Event",
  freelancer: "Freelancer",
}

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
      if (withdrawable && WITHDRAWABLE_STATUSES.includes(a.status)) {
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

const empty = (title: string, text: string): Block => ({ type: "empty", title, text })

const jobs = live({
  load: async () => null,
  build: (): Block[] => [
    header("Jobs for you", "Open jobs, projects and collaborations. Open one to apply."),
    { type: "custom", node: createElement(JobsView) },
  ],
})

const applications = live<Paged<ApplicationView>>({
  load: () => api.applications.mine({ kind: "application" }),
  build: (page, ctx) => [
    header("Applications", "Everything you applied to. Status changes also arrive as alerts and emails."),
    page.items.length
      ? applicationsTable("Your applications", page.items, ctx)
      : empty("No applications yet", "Apply to a job from Jobs for you and track it here."),
  ],
})

const crew = live<Paged<ApplicationView>>({
  load: () => api.applications.mine({ kind: "staff" }),
  build: (page, ctx) => [
    header("Crew and volunteer", "Help run events as crew or a volunteer."),
    page.items.length
      ? applicationsTable("Your crew applications", page.items, ctx)
      : empty("No crew applications yet", "Apply for an open role below."),
    { type: "custom", node: createElement(CrewRoles) },
  ],
})

const events = live<Registration[]>({
  load: () => api.events.myRegistrations(),
  build: (regs, ctx) => [
    header("My events", "Events you registered for with this account's email."),
    regs.length
      ? {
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
                      act("Cancel registration", ctx, () => api.events.cancelRegistration(r.event.id, r.id), {
                        variant: "light",
                        confirm: "Cancel this registration?",
                        message: "Registration cancelled",
                      }),
                    ]
                  : [],
            },
          ]),
        }
      : empty("No events yet", "Register for an event and your ticket or waitlist spot shows up here."),
  ],
})

const saved = live<SaveView[]>({
  load: () => api.engagement.saves(),
  build: (items, ctx) => [
    header("Saved", "Opportunities, events and freelancers you bookmarked."),
    items.length
      ? {
          type: "table",
          title: "Saved items",
          columns: ["Item", "Type", "Details", ""],
          rows: items.map((s) => [
            cell(s.title, undefined, s.href),
            SAVE_LABEL[s.targetType],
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
        }
      : empty("Nothing saved yet", "Bookmark opportunities, events or freelancers to find them here."),
  ],
})

const messages = live({
  load: async () => null,
  build: () => [header("Messages", "Conversations tied to your applications."), { type: "messages" }],
})

export const memberViews: Record<string, LiveView> = {
  dashboard: customView((ctx) => createElement(MemberHome, { user: ctx.user })),
  jobs,
  applications,
  crew,
  profile: profileView("Profile"),
  events,
  messages,
  saved,
}

export { messages as messagesView }
export { settingsView } from "./settings"
