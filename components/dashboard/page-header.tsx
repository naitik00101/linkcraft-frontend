import type { ActionDef } from "@/types/dashboard"
import { ActionButton } from "@/components/dashboard/action-button"

export function DashboardHeader({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ActionDef
}) {
  return (
    <div className="pgh">
      <div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <ActionButton action={action} />}
    </div>
  )
}
