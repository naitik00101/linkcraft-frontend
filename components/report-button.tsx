"use client"

/**
 * Lets a signed-in user report a listing, event or profile for admin review.
 */

import * as React from "react"
import { createPortal } from "react-dom"

import { api } from "@/lib/api/domain"
import { errorMessage } from "@/lib/api/client"
import { toast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from "@/components/auth/auth-provider"
import { useGate } from "@/components/gate-provider"
import { Icons } from "@/components/icons"

interface ReportButtonProps {
  targetType: "listing" | "event" | "profile" | "organization"
  targetId: string
  children?: React.ReactNode
}

/** Text link that opens a short report form. Reports go to the admin queue. */
export function ReportButton({ targetType, targetId, children = "Report" }: ReportButtonProps) {
  const { status } = useAuth()
  const { requireAuth } = useGate()
  const dialog = React.useRef<HTMLDialogElement>(null)
  const [reason, setReason] = React.useState("")
  const [busy, setBusy] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [mounted, setMounted] = React.useState(false)

  React.useEffect(() => setMounted(true), [])

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      // console.debug("[report] sending", targetType, targetId)
      const result = await api.engagement.report({ targetType, targetId, reason })
      dialog.current?.close()
      setReason("")
      toast(result.message)
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <button
        type="button"
        className="btn sm g pb-report"
        onClick={() => {
          if (status !== "authenticated") return requireAuth("Log in to send a report")
          dialog.current?.showModal()
        }}
      >
        <Icons.flag size={14} />
        {children}
      </button>
      {mounted &&
        createPortal(
          <dialog ref={dialog} aria-label="Report">
            <form method="dialog">
              <button className="gx" aria-label="Close">
                <Icons.x size={18} />
              </button>
            </form>
            <h3>What is wrong?</h3>
            <form onSubmit={submit}>
              <div className="fld">
                <Label htmlFor={`report-${targetId}`}>Reason</Label>
                <Textarea
                  id={`report-${targetId}`}
                  value={reason}
                  maxLength={500}
                  required
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>
              {error && (
                <p className="err" role="alert">
                  {error}
                </p>
              )}
              <Button
                type="submit"
                size="lg"
                disabled={busy || !reason.trim()}
                loading={busy}
              >
                {busy ? "Sending…" : "Send report"}
              </Button>
            </form>
          </dialog>,
          document.body
        )}
    </>
  )
}
