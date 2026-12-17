/**
 * Wraps all dashboard pages in the client-side auth/role check (middleware only checks the cookie exists).
 */

import { RequireAuth } from "@/components/auth/require-auth"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <RequireAuth>{children}</RequireAuth>
}
