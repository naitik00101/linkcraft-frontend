/**
 * Dashboard workspace page for every role and every view: /dashboard/<role>/<view>.
 *
 * Used by: links in the dashboard sidebar (DashboardFrame) and the /dashboard redirect.
 * Server component: it only validates the URL against config and picks the frame; the
 * real data is loaded in the browser by LiveView because it needs the user's session.
 * Flow: URL params → dashboardConfig[role] (sidebar + titles) → DashboardFrame
 *       → LiveView(role, view) → api calls → BlockRenderer
 */

import type { Metadata } from "next"
import { notFound } from "next/navigation"

import {
  dashboardConfig,
  dashboardRoles,
  isDashboardRole,
} from "@/config/dashboard"
import { DashboardFrame } from "@/components/dashboard/dashboard-frame"
import { LiveView } from "@/components/dashboard/live-view"

interface PageProps {
  /** role = first URL segment (member, company...). view = optional rest; [[...view]] makes it optional. */
  params: Promise<{ role: string; view?: string[] }>
}

/**
 * One route for every dashboard workspace: /dashboard/<role>/<view>. Role and view come from config/dashboard.ts.
 */

// Pre-builds every role/view page from the config so only real routes exist.
export function generateStaticParams() {
  return dashboardRoles.flatMap((r) => [
    // view: [] is the role's home URL (/dashboard/<role>); nav[0] is skipped below because it is that same page.
    { role: r.role, view: [] },
    ...r.nav.slice(1).map((n) => ({ role: r.role, view: [n.view] })),
  ])
}

/**
 * Builds the browser tab title, e.g. "Company · Listings".
 * Returns empty metadata for an unknown role because the page itself will 404.
 */
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { role, view } = await params
  if (!isDashboardRole(role)) return {}
  const config = dashboardConfig[role]
  // No view in the URL means the first sidebar item, so look that one up for the title.
  const item = config.nav.find(
    (n) => n.view === (view?.[0] ?? config.nav[0].view)
  )
  return {
    title: `${config.label} · ${item?.title ?? "Workspace"}`,
    // Private workspaces must never show up in search results.
    robots: { index: false },
  }
}

/**
 * Checks the role and view are real, then renders the dashboard frame with the live view inside.
 * Calls notFound() (shows the 404 page) for anything not listed in config/dashboard.ts.
 */
export default async function WorkspacePage({ params }: PageProps) {
  const { role, view } = await params
  // console.debug("[dashboard] workspace route", role, view)
  // Unknown role, extra path segments or unknown view all 404; the first nav item is the default view.
  if (!isDashboardRole(role) || (view && view.length > 1)) notFound()

  const config = dashboardConfig[role]
  const slug = view?.[0] ?? config.nav[0].view
  // Only views that appear in this role's sidebar are allowed, so /dashboard/member/admin-only-view 404s.
  if (!config.nav.some((n) => n.view === slug)) notFound()

  // DashboardFrame draws the sidebar and header; LiveView fetches and renders the view's data.
  return (
    <DashboardFrame config={config} view={slug}>
      <LiveView role={role} view={slug} />
    </DashboardFrame>
  )
}
