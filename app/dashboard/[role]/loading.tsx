import { Skeleton } from "@/components/ui/skeleton"

export default function RoleLoading() {
  return (
    <div className="pg-load" role="status" aria-busy="true">
      <span className="sr-only">Loading</span>
      <Skeleton className="pg-head" />
      <Skeleton className="pg-sub" />
      <div className="pg-grid">
        <Skeleton />
        <Skeleton />
        <Skeleton />
      </div>
    </div>
  )
}
