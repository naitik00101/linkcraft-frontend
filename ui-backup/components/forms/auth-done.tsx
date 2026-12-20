import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { Icon, type IconName } from "@/components/icons"

interface AuthDoneProps {
  icon: IconName
  title: string
  children: React.ReactNode
  action: { label: string; href: string }
}

/** Confirmation shown in place of an auth form after a (preview) submit. */
export function AuthDone({ icon, title, children, action }: AuthDoneProps) {
  return (
    <div className="done on">
      <Icon name={icon} size={40} />
      <h3>{title}</h3>
      <p>{children}</p>
      <Link className={buttonVariants({ size: "lg" })} href={action.href}>
        {action.label}
      </Link>
    </div>
  )
}
