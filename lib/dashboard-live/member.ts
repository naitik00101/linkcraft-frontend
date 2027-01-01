import {
  WITHDRAWABLE_STATUSES,
  type ApplicationView,
  type Paged,
  type SaveTarget,
  type SaveView,
} from "@linkcraft/contracts"

import type { ActionDef, Block, TableCell } from "@/types/dashboard"
import { api } from "@/lib/api/domain"
import { header } from "@/data/dashboard/helpers"

import {
  act,
  cappedNote,
  cell,
  customView,
  fmtDate,
  live,
  loadAll,
  messageAction,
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
        a.contactPhone ? cell(a.orgName, a.contactPhone) : a.orgName,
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
  load: () => loadAll((page) => api.applications.mine({ kind: "listing", page })),
  build: (page, ctx) => [
    header("Applications", "Everything you applied to. Status changes also arrive as alerts and emails."),
    page.items.length
      ? applicationsTable("Your applications", page.items, ctx)
      : empty("No applications yet", "Apply to a job from Jobs for you and track it here."),
    ...cappedNote(page),
  ],
})

const crew = live<Paged<ApplicationView>>({
  load: () => loadAll((page) => api.applications.mine({ kind: "staff", page })),
  build: (page, ctx) => [
    header("Event work", "Paid roles at events: the ones you applied for, and open roles you can apply to."),
    page.items.length
      ? applicationsTable("Your event work applications", page.items, ctx)
      : empty("No event work yet", "Apply for an open paid role below."),
    ...cappedNote(page),
    { type: "custom", node: createElement(CrewRoles) },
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
  profile: profileView("Profile", false),
  messages,
  saved,
}

export { messages as messagesView }
export { settingsView } from "./settings"
