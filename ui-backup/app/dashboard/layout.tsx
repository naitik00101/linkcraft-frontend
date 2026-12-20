/**
 * Wraps all dashboard pages in the client-side auth/role check (middleware only checks the cookie exists).
 *
 * Used by: every route under /dashboard.
 * Server component itself; RequireAuth is a client component because it needs the
 * signed-in user from AuthProvider, which only exists in the browser.
 * Flow: middleware (cookie present?) → this layout → RequireAuth (real user + role?) → page
 */

import { RequireAuth } from "@/components/auth/require-auth"

/**
 * Puts every dashboard page behind RequireAuth so a signed-out visitor never sees private data.
 * @param children - the dashboard page for the current URL.
 */
export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return <RequireAuth>{children}</RequireAuth>
}
