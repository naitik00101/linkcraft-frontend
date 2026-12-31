import { Loader } from "@/components/ui/loader"

export default function MarketingLoading() {
  return (
    <main id="main" className="pg-load" aria-busy="true">
      <Loader variant="page" />
    </main>
  )
}
