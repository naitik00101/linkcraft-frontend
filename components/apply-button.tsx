"use client"

import * as React from "react"
import type { ApplicationView } from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { errorMessage } from "@/lib/api/client"
import { toast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Loader } from "@/components/ui/loader"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { useAuth } from "@/components/auth/auth-provider"
import { useEngagement } from "@/components/engagement-provider"
import { useGate } from "@/components/gate-provider"
import { Icons } from "@/components/icons"

type ApplyTarget = { listingId: string } | { eventId: string; roleId: string }

interface ApplyButtonProps {
  target: ApplyTarget
  label: string
  gateMessage: string
  title: string
  size?: "sm" | "default" | "lg"
  variant?: "light"
  disabled?: boolean
}

interface ApplyFormProps {
  target: ApplyTarget
  label: string
  noteLabel?: string
  withLink?: boolean
  children?: React.ReactNode
  onSent: (application: ApplicationView) => void
}

const keyOf = (target: ApplyTarget) =>
  "listingId" in target ? target.listingId : `${target.eventId}:${target.roleId}`

export function ApplyForm({
  target,
  label,
  noteLabel = "Why are you a good fit?",
  withLink = true,
  children,
  onSent,
}: ApplyFormProps) {
  const { hasPhone, markApplied, markPhone } = useEngagement()
  const [note, setNote] = React.useState("")
  const [phone, setPhone] = React.useState("")
  const askPhone = hasPhone === false
  const [link, setLink] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const key = keyOf(target)

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    const dto = {
      note,
      links: withLink && link.trim() ? [link.trim()] : [],
      phone: askPhone ? phone.trim() : undefined,
    }
    try {
      const application =
        "listingId" in target
          ? await api.applications.applyToListing(target.listingId, dto)
          : await api.applications.applyToRole(target.eventId, target.roleId, dto)
      markApplied(key)
      if (askPhone) markPhone()
      onSent(application)
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="pb-form" onSubmit={submit}>
      <div className="fld">
        <Label htmlFor={`note-${key}`}>{noteLabel}</Label>
        <Textarea
          id={`note-${key}`}
          rows={4}
          value={note}
          maxLength={2000}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
      {withLink && (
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
      )}
      {askPhone && (
        <div className="fld">
          <Label htmlFor={`phone-${key}`}>Phone number</Label>
          <Input
            id={`phone-${key}`}
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            required
            value={phone}
            placeholder="+91 98765 43210"
            onChange={(e) => setPhone(e.target.value)}
          />
          <p className="hint">Asked once. The team sees it only after they shortlist you.</p>
        </div>
      )}
      {children}
      {error && (
        <p className="err" role="alert">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" block disabled={busy} aria-busy={busy || undefined}>
        {busy ? <Loader variant="inline" label="Sending" /> : <Icons.send size={16} />}
        {busy ? "Sending…" : label}
      </Button>
    </form>
  )
}

export function ApplyButton({
  target,
  label,
  gateMessage,
  title,
  size = "sm",
  variant,
  disabled,
}: ApplyButtonProps) {
  const { status } = useAuth()
  const { requireAuth } = useGate()
  const { isApplied } = useEngagement()
  const dialog = React.useRef<HTMLDialogElement>(null)
  const key = keyOf(target)

  if (isApplied(key)) {
    return (
      <Button size={size} variant={variant} disabled>
        <Icons.check size={14} /> Applied
      </Button>
    )
  }

  const open = () => {
    if (status !== "authenticated") return requireAuth(gateMessage)
    dialog.current?.showModal()
  }

  return (
    <>
      <Button size={size} variant={variant} disabled={disabled} onClick={open}>
        {label}
      </Button>
      <dialog ref={dialog} aria-labelledby={`apply-${key}`}>
        <form method="dialog">
          <button className="gx" aria-label="Close">
            <Icons.x size={18} />
          </button>
        </form>
        <h3 id={`apply-${key}`}>{title}</h3>
        <ApplyForm
          target={target}
          label={label}
          onSent={() => {
            dialog.current?.close()
            toast("listingId" in target ? "Sent. Follow it from your dashboard." : "Sent. Track it under Event work.")
          }}
        />
      </dialog>
    </>
  )
}
