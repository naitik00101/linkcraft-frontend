/**
 * Dashboard workspace page for every role and every view: /dashboard/<role>/<view>.
 *
 * Server component: it only validates the URL against config; the sidebar and top bar come from
 * app/dashboard/[role]/layout.tsx, and the real data is loaded in the browser by LiveView.
 * Flow: URL params → dashboardConfig[role] → LiveView(role, view) → api calls → BlockRenderer
 */

import type { Metadata } from "next"
import { notFound } from "next/navigation"

import type { DashboardRoleConfig } from "@/types/dashboard"
import {
  dashboardConfig,
  dashboardRoles,
  isDashboardRole,
} from "@/config/dashboard"
import { LiveView } from "@/components/dashboard/live-view"

interface PageProps {
  params: Promise<{ role: string; view?: string[] }>
}

const routes = (config: DashboardRoleConfig) =>
  new Map(config.nav.filter((n) => !n.href).map((n) => [n.view, n] as const))

export function generateStaticParams() {
  return dashboardRoles.flatMap((r) => [
    { role: r.role, view: [] },
    ...[...routes(r).keys()]
      .filter((view) => view !== r.nav[0].view)
      .map((view) => ({ role: r.role, view: [view] })),
  ])
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { role, view } = await params
  if (!isDashboardRole(role)) return {}
  const config = dashboardConfig[role]
  const item = routes(config).get(view?.[0] ?? config.nav[0].view)
  return {
    title: `${config.label} · ${item?.title ?? "Workspace"}`,
    robots: { index: false },
  }
}

export default async function WorkspacePage({ params }: PageProps) {
  const { role, view } = await params
  if (!isDashboardRole(role) || (view && view.length > 1)) notFound()

  const config = dashboardConfig[role]
  const slug = view?.[0] ?? config.nav[0].view
  if (!routes(config).has(slug)) notFound()

  return <LiveView role={role} view={slug} />
}
