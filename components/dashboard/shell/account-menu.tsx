import Link from "next/link"
import type { RoleSummaryView, UserRole } from "@linkcraft/contracts"

import { Avatar } from "@/components/ui/avatar"
import { Loader } from "@/components/ui/loader"
import { Icons } from "@/components/icons"
import { RoleRows } from "@/components/dashboard/shell/roles"

interface AccountMenuProps {
  name: string
  email: string
  roles: RoleSummaryView[]
  current: UserRole
  settingsHref?: string
  profileHref?: string
  leaving: boolean
  onLogOut: () => void
  onClose: () => void
}

export function AccountMenu({
  name,
  email,
  roles,
  current,
  settingsHref,
  profileHref,
  leaving,
  onLogOut,
  onClose,
}: AccountMenuProps) {
  return (
    <div id="sh-account" className="sh-pop">
      <div className="sh-pop-head">
        <Avatar name={name} />
        <span className="sh-role-text">
          <b>{name}</b>
          <small>{email}</small>
        </span>
      </div>
      {roles.length > 1 && (
        <>
          <p className="sh-poph">Switch role</p>
          <RoleRows roles={roles} current={current} userName={name} full />
          <hr className="sh-hr" />
        </>
      )}
      {settingsHref && (
        <Link
          className="sh-mi"
          href={`${settingsHref}?tab=roles`}
          onClick={onClose}
        >
          <Icons.layers size={16} />
          Roles
          <small>add, hide, login choice</small>
        </Link>
      )}
      {profileHref && (
        <Link className="sh-mi" href={profileHref} onClick={onClose}>
          <Icons.idcard size={16} />
          My profile
        </Link>
      )}
      {settingsHref && (
        <Link className="sh-mi" href={settingsHref} onClick={onClose}>
          <Icons.sliders size={16} />
          Settings
        </Link>
      )}
      {(settingsHref || profileHref) && <hr className="sh-hr" />}
      <button
        type="button"
        className="sh-mi"
        onClick={onLogOut}
        disabled={leaving}
        aria-busy={leaving}
      >
        {leaving ? <Loader variant="inline" label="Logging out" /> : <Icons.arrow size={16} />}
        {leaving ? "Logging out…" : "Log out"}
      </button>
    </div>
  )
}
