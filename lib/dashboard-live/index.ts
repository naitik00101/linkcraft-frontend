/**
 * Registry that maps role + view name to its definition. Unknown names fall back to the 'Coming soon' block.
 */

import type { DashboardRole } from "@/types/dashboard"

import type { LiveView } from "./common"
import { adminViews } from "./admin"
import { companyViews } from "./company"
import { freelancerViews } from "./freelancer"
import { memberViews } from "./member"
import { organizerViews } from "./organizer"
import { settingsView } from "./settings"

const shared = (views: Record<string, LiveView>): Record<string, LiveView> => ({
  ...views,
  events: memberViews.events,
  messages: memberViews.messages,
  saved: memberViews.saved,
  settings: settingsView,
})

export const liveViews: Record<DashboardRole, Record<string, LiveView>> = {
  member: shared(memberViews),
  freelancer: shared(freelancerViews),
  company: shared({
    ...companyViews,
    manage: organizerViews.manage,
    registrations: organizerViews.registrations,
    staff: organizerViews.staff,
    create: organizerViews.create,
  }),
  organizer: shared(organizerViews),
  admin: adminViews,
}
