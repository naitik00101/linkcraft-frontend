import { notFound } from "next/navigation"

import { dashboardConfig, isDashboardRole } from "@/config/dashboard"
import { DashboardFrame } from "@/components/dashboard/dashboard-frame"

interface RoleLayoutProps {
  children: React.ReactNode
  params: Promise<{ role: string }>
}

export default async function RoleLayout({ children, params }: RoleLayoutProps) {
  const { role } = await params
  if (!isDashboardRole(role)) notFound()
  return (
    <DashboardFrame config={dashboardConfig[role]}>{children}</DashboardFrame>
  )
}
