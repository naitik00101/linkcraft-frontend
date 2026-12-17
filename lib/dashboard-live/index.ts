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

export const liveViews: Record<DashboardRole, Record<string, LiveView>> = {
  member: memberViews,
  freelancer: freelancerViews,
  company: companyViews,
  organizer: organizerViews,
  admin: adminViews,
}
