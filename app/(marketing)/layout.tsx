/**
 * Shared shell for every public page in the (marketing) route group: home, explore,
 * events, freelancers, opportunities, about, legal and so on.
 * "(marketing)" is a route group, so it adds no segment to the URL.
 *
 * Server component: it only arranges the header, the page and the footer.
 * GateProvider (client) lets any page inside open the "sign in to continue" dialog.
 * Flow: StickyHeader → page content → SiteFooter, all inside GateProvider
 */

import { GateProvider } from "@/components/gate-provider"
import { SiteFooter } from "@/components/site-footer"
import { StickyHeader } from "@/components/site-header"

/**
 * Wraps a public page with the site header, footer and sign-in gate.
 * @param children - the marketing page for the current URL.
 */
export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    // GateProvider is outermost so the header and the page can both trigger the sign-in gate.
    <GateProvider>
      <StickyHeader />
      {children}
      <SiteFooter />
    </GateProvider>
  )
}
