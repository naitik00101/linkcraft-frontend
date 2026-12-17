/**
 * Shared dashboard UI helpers for status badge styling and preview-only toast formatting.
 */

import type { BadgeProps } from "@/components/ui/badge"

// Status label buckets mapped to semantic badge colors across all dashboard tables and cards.

const GREEN = new Set(
  "Shortlisted Confirmed Verified Active Published Accepted Resolved Completed Delivered Replied Registered Attended Approved Available".split(
    " "
  )
)
const WARN = new Set([
  "Pending review",
  "Pending",
  "Draft",
  "Waitlist",
  "In review",
  "Invited",
  "Awaiting",
  "Closing soon",
  "In progress",
  "Escalated",
  "Open report",
])
const RED = new Set(
  "Rejected Suspended Closed Restricted Removed Declined Cancelled".split(" ")
)
const GRAY = new Set("Unverified Sent Waiting Viewer Attendee".split(" "))

/** Maps a status label to the badge colour used across every workspace. */
export function statusVariant(
  status: string
): NonNullable<BadgeProps["variant"]> {
  // console.debug("[dashboard] statusVariant", status)
  if (GREEN.has(status)) return "success"
  if (WARN.has(status)) return "warning"
  if (RED.has(status)) return "destructive"
  if (GRAY.has(status)) return "secondary"
  return "default"
}

/** Toast text for a preview-only action. */
export function actionToast(label: string, toast?: string): string {
  const message = toast ?? label
  // Avoid appending "(preview only)" twice if the caller already included it.
  return /preview\)$/.test(message) ? message : `${message} (preview only)`
}
