"use client"

import * as React from "react"
import Link from "next/link"

import { api } from "@/lib/api/domain"
import { buttonVariants } from "@/components/ui/button"
import { useAuth } from "@/components/auth/auth-provider"
import { Icons } from "@/components/icons"

export function CompanyProfileActions({ slug }: { slug: string }) {
  const { user } = useAuth()
  const isCompany = user?.roles.includes("company") ?? false
  const recorded = React.useRef<string | null>(null)

  React.useEffect(() => {
    if (!isCompany || recorded.current === slug) return
    recorded.current = slug
    api.profiles.recordView(slug).catch(() => undefined)
  }, [isCompany, slug])

  if (!isCompany) return null
  return (
    <Link
      className={buttonVariants()}
      href={`/dashboard/company/talent?invite=${encodeURIComponent(slug)}`}
    >
      <Icons.send size={16} />
      Invite to project
    </Link>
  )
}
