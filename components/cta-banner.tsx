import Link from "next/link"

import { buttonVariants } from "@/components/ui/button"
import { ThreadsVideo } from "@/components/threads-video"

interface CtaBannerProps {
  title: string
  action: { label: string; href: string }
  note?: string
}

export function CtaBanner({
  title,
  action,
  note = "Names, prices and figures on this page are sample content for illustration.",
}: CtaBannerProps) {
  return (
    <section style={{ padding: "32px 0 0" }}>
      <div className="w">
        <div className="ctab">
          <ThreadsVideo preload="metadata" />
          <h2 className="h2">{title}</h2>
          <Link href={action.href} className={buttonVariants({ size: "lg" })}>
            {action.label}
          </Link>
        </div>
        <p className="note">{note}</p>
      </div>
    </section>
  )
}
