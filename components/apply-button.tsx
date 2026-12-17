"use client"

/**
 * Apply button for listings and staff roles: signed-out users are sent to log in, applied state comes from EngagementProvider.
 */

import * as React from "react"

import { api } from "@/lib/api/domain"
import { errorMessage } from "@/lib/api/client"
import { toast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/components/auth/auth-provider"
import { useEngagement } from "@/components/engagement-provider"
import { useGate } from "@/components/gate-provider"
import { Icons } from "@/components/icons"

interface ApplyButtonProps {
  target: { listingId: string } | { eventId: string; roleId: string }
  label: string
  gateMessage: string
  title: string
  size?: "sm" | "default" | "lg"
  disabled?: boolean
}

// Same key format EngagementProvider uses to remember applied items (listing id, or event:role).
const keyOf = (target: ApplyButtonProps["target"]) =>
  "listingId" in target ? target.listingId : `${target.eventId}:${target.roleId}`

/** Opens a short form and sends the application. Signed-out visitors get the login prompt. */
export function ApplyButton({
  target,
  label,
  gateMessage,
  title,
  size = "sm",
  disabled,
}: ApplyButtonProps) {
  const { status } = useAuth()
  const { requireAuth } = useGate()
  const { isApplied, markApplied } = useEngagement()
  const dialog = React.useRef<HTMLDialogElement>(null)
  const [note, setNote] = React.useState("")
  const [link, setLink] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const key = keyOf(target)

  // Already applied: show a disabled state so duplicate submissions are impossible from the UI.
  if (isApplied(key)) {
    return (
      <Button size={size} disabled>
        <Icons.check size={14} /> Applied
      </Button>
    )
  }

  const open = () => {
    if (status !== "authenticated") return requireAuth(gateMessage)
    setError(null)
    dialog.current?.showModal()
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    setBusy(true)
    setError(null)
    const dto = { note, links: link.trim() ? [link.trim()] : [] }
    try {
      // console.debug("[apply] submitting", key, dto)
      // Listings and event roles use different endpoints but the same payload.
      if ("listingId" in target) {
        await api.applications.applyToListing(target.listingId, dto)
      } else {
        await api.applications.applyToRole(target.eventId, target.roleId, dto)
      }
      // Update the shared applied set so every button for this item flips without a refetch.
      markApplied(key)
      dialog.current?.close()
      toast("Sent. Track it under Applications in your dashboard.")
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Button size={size} disabled={disabled} onClick={open}>
        {label}
      </Button>
      <dialog ref={dialog} aria-labelledby={`apply-${key}`}>
        <form method="dialog">
          <button className="gx" aria-label="Close">
            <Icons.x size={18} />
          </button>
        </form>
        <h3 id={`apply-${key}`}>{title}</h3>
        <form onSubmit={submit}>
          <div className="fld">
            <Label htmlFor={`note-${key}`}>Why are you a good fit?</Label>
            <Textarea
              id={`note-${key}`}
              value={note}
              maxLength={2000}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
          <div className="fld">
            <Label htmlFor={`link-${key}`}>Portfolio or profile link (optional)</Label>
            <Input
              id={`link-${key}`}
              type="url"
              value={link}
              placeholder="https://"
              onChange={(e) => setLink(e.target.value)}
            />
          </div>
          {error && (
            <p className="err" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" disabled={busy}>
            {busy ? "Sending…" : label}
          </Button>
        </form>
      </dialog>
    </>
  )
}
