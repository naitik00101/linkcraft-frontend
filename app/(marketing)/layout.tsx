import { GateProvider } from "@/components/gate-provider"
import { SiteFooter } from "@/components/site-footer"
import { StickyHeader } from "@/components/site-header"

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <GateProvider>
      <StickyHeader />
      {children}
      <SiteFooter />
    </GateProvider>
  )
}
