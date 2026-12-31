import { Loader } from "@/components/ui/loader"

export default function RoleLoading() {
  return (
    <div className="pg-load" aria-busy="true">
      <Loader variant="page" />
    </div>
  )
}
