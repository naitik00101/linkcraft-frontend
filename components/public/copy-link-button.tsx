"use client"

import { toast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Icons } from "@/components/icons"

export function CopyLinkButton() {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      toast("Link copied")
    } catch {
      toast("Could not copy the link")
    }
  }

  return (
    <Button size="sm" variant="light" onClick={copy}>
      <Icons.link size={14} />
      Copy link
    </Button>
  )
}
