import type { OrgView, TrustState } from "@linkcraft/contracts"

import { buttonVariants } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Icons } from "@/components/icons"
import { CopyLinkButton } from "@/components/public/copy-link-button"
import { ReportButton } from "@/components/report-button"

export function VerifiedBadge({ trust }: { trust: TrustState }) {
  if (trust !== "verified") return null
  return (
    <Badge variant="success">
      <Icons.verified size={13} />
      Verified
    </Badge>
  )
}

export function OrgActions({ org }: { org: OrgView }) {
  return (
    <>
      {org.website && (
        <a
          className={buttonVariants({ size: "sm", variant: "light" })}
          href={org.website}
          target="_blank"
          rel="noopener noreferrer nofollow"
        >
          <Icons.globe size={14} />
          Website
        </a>
      )}
      <CopyLinkButton />
      <ReportButton targetType="organization" targetId={org.id} />
    </>
  )
}
