/**
 * /dashboard has no screen of its own. It sends the visitor to the member workspace,
 * which every signed-in user has.
 *
 * Server component: redirect() runs on the server, so the browser never paints this page.
 * Flow: /dashboard → redirect → /dashboard/member → app/dashboard/[role]/[[...view]]/page.tsx
 */

import { redirect } from "next/navigation"

/** Sends /dashboard to the default member workspace. */
export default function DashboardIndex() {
  // console.debug("[dashboard] redirecting /dashboard to /dashboard/member")
  redirect("/dashboard/member")
}
