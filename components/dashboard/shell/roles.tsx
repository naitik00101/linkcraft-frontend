import Link from "next/link"
import type { RoleSummaryView, UserRole } from "@linkcraft/contracts"

import { cn } from "@/lib/utils"
import { Icon, Icons, type IconName } from "@/components/icons"

const ROLE_ICON: Record<UserRole, IconName> = {
  member: "user",
  freelancer: "pen",
  company: "building",
  organizer: "ticket",
  admin: "shield",
}

export const shortSubtitle = (subtitle: string) => subtitle.split(" · ")[0]

function RoleTile({ role }: { role: UserRole }) {
  return (
    <span className="sh-tile" data-role={role}>
      <Icon name={ROLE_ICON[role]} size={14} />
    </span>
  )
}

interface RoleBlockProps {
  role: UserRole
  label: string
  subtitle: string
}

export function RoleBlock({ role, label, subtitle }: RoleBlockProps) {
  return (
    <div className="sh-role-one">
      <RoleTile role={role} />
      <span className="sh-role-text">
        <b>{label}</b>
        {subtitle && <small>{subtitle}</small>}
      </span>
    </div>
  )
}

interface RoleListProps {
  roles: RoleSummaryView[]
  current: UserRole
}

export function RoleRows({
  roles,
  current,
  userName,
  full = false,
}: RoleListProps & { userName: string; full?: boolean }) {
  return (
    <>
      {roles.map((r) => {
        const on = r.role === current
        const sub =
          r.subtitle === userName
            ? ""
            : full
              ? r.subtitle
              : shortSubtitle(r.subtitle)
        return (
          <Link
            key={r.role}
            href={`/dashboard/${r.role}`}
            className={cn("sh-role", on && "on")}
            aria-current={on || undefined}
          >
            <RoleTile role={r.role} />
            <span className="sh-role-text">
              <b>{r.label}</b>
              {sub && <small>{sub}</small>}
            </span>
            {on ? (
              <Icons.check size={16} strokeWidth={2.5} />
            ) : (
              r.count > 0 && <span className="sh-cnt">{r.count} new</span>
            )}
          </Link>
        )
      })}
    </>
  )
}

export function RoleChips({ roles, current }: RoleListProps) {
  return (
    <div className="sh-chips" role="group" aria-label="Your roles">
      {roles.map((r) => {
        const on = r.role === current
        return (
          <Link
            key={r.role}
            href={`/dashboard/${r.role}`}
            className={cn("sh-chip", on && "on")}
            aria-current={on || undefined}
          >
            {on && <Icons.check size={14} strokeWidth={2.5} />}
            {r.label}
            {!on && r.count > 0 && (
              <span className="sh-cnt">{r.count} new</span>
            )}
          </Link>
        )
      })}
    </div>
  )
}
