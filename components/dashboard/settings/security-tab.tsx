"use client"

import type { AuthUser } from "@linkcraft/contracts"

import { ChangePasswordForm } from "@/components/dashboard/change-password-form"
import { SettingsCard } from "@/components/dashboard/settings/tabs/settings-card"

export interface SecurityTabProps {
  user: AuthUser
}

export function SecurityTab({ user }: SecurityTabProps) {
  return (
    <div className="stx-stack">
      <SettingsCard
        title="Login email"
        sub="You sign in with this email. It cannot be changed here."
        aside={
          <span className="stx-chip">
            {user.isEmailVerified ? "Verified" : "Not verified"}
          </span>
        }
      >
        <dl className="stx-body stx-dl">
          <div>
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </div>
          <div>
            <dt>Sign-in</dt>
            <dd>{user.hasPassword === false ? "Google" : "Email and password"}</dd>
          </div>
        </dl>
      </SettingsCard>
      <ChangePasswordForm />
    </div>
  )
}
