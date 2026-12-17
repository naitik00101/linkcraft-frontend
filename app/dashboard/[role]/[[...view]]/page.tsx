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
  params: Promise<{ role: string; view?: string[] }>
}

/**
 * One route for every dashboard workspace: /dashboard/<role>/<view>. Role and view come from config/dashboard.ts.
 */

// Pre-builds every role/view page from the config so only real routes exist.
export function generateStaticParams() {
  return dashboardRoles.flatMap((r) => [
    { role: r.role, view: [] },
    ...r.nav.slice(1).map((n) => ({ role: r.role, view: [n.view] })),
  ])
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { role, view } = await params
  if (!isDashboardRole(role)) return {}
  const config = dashboardConfig[role]
  const item = config.nav.find(
    (n) => n.view === (view?.[0] ?? config.nav[0].view)
  )
  return {
    title: `${config.label} · ${item?.title ?? "Workspace"}`,
    // Private workspaces must never show up in search results.
    robots: { index: false },
  }
}

export default async function WorkspacePage({ params }: PageProps) {
  const { role, view } = await params
  // Unknown role, extra path segments or unknown view all 404; the first nav item is the default view.
  if (!isDashboardRole(role) || (view && view.length > 1)) notFound()

  const config = dashboardConfig[role]
  const slug = view?.[0] ?? config.nav[0].view
  if (!config.nav.some((n) => n.view === slug)) notFound()

  return (
    <DashboardFrame config={config} view={slug}>
      <LiveView role={role} view={slug} />
    </DashboardFrame>
  )
}
