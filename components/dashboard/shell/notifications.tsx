import * as React from "react"
import Link from "next/link"
import type { NotificationsResponse, NotificationView } from "@linkcraft/contracts"

import { errorMessage, isReportedGlobally } from "@/lib/api/client"
import { api } from "@/lib/api/domain"
import { cn } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import { Skeleton } from "@/components/ui/skeleton"
import { Loader } from "@/components/ui/loader"
import { useLockedClick } from "@/components/ui/button"
import { Icons } from "@/components/icons"
import { timeAgo } from "@/components/kit"

interface NotificationsMenuProps {
  alerts: NotificationsResponse | null
  failed: boolean
  open: boolean
  marking: boolean
  fallbackHref: string
  onToggle: () => void
  onClose: () => void
  onRetry: () => void
  onMarkAll: () => void
}

export function NotificationsMenu({
  alerts,
  failed,
  open,
  marking,
  fallbackHref,
  onToggle,
  onClose,
  onRetry,
  onMarkAll,
}: NotificationsMenuProps) {
  const bell = React.useRef<HTMLButtonElement>(null)
  const panel = React.useRef<HTMLDivElement>(null)
  const [older, setOlder] = React.useState<NotificationView[]>([])
  const [olderHasMore, setOlderHasMore] = React.useState(false)
  const [readIds, setReadIds] = React.useState<Set<string>>(() => new Set())

  const items = React.useMemo(() => {
    const first = alerts?.items ?? []
    const ids = new Set(first.map((n) => n.id))
    return [...first, ...older.filter((n) => !ids.has(n.id))]
  }, [alerts, older])
  const isRead = (n: NotificationView) =>
    n.read || readIds.has(n.id) || alerts?.unread === 0
  const unread = Math.max(
    0,
    (alerts?.unread ?? 0) - items.filter((n) => !n.read && readIds.has(n.id)).length
  )
  const hasMore = older.length ? olderHasMore : Boolean(alerts?.hasMore)

  const fail = (error: unknown) => {
    if (!isReportedGlobally(error)) toast(errorMessage(error))
  }

  const markOne = (n: NotificationView) => {
    onClose()
    if (isRead(n)) return
    setReadIds((prev) => new Set(prev).add(n.id))
    api.engagement.markOneRead(n.id).catch((error: unknown) => {
      setReadIds((prev) => {
        const next = new Set(prev)
        next.delete(n.id)
        return next
      })
      fail(error)
    })
  }

  const loadMore = async () => {
    const last = items[items.length - 1]
    if (!last) return
    try {
      const page = await api.engagement.notifications(last.createdAt)
      setOlder((prev) => [...prev, ...page.items])
      setOlderHasMore(page.hasMore)
    } catch (error) {
      fail(error)
    }
  }
  const more = useLockedClick(loadMore)
  const retry = useLockedClick(onRetry)

  React.useEffect(() => {
    if (open) panel.current?.focus()
  }, [open])

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape" && open) {
      onClose()
      bell.current?.focus()
      return
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return
    const items = Array.from(
      panel.current?.querySelectorAll<HTMLElement>("a, button:not(:disabled)") ??
        []
    )
    if (!items.length) return
    e.preventDefault()
    const at = items.indexOf(document.activeElement as HTMLElement)
    const step = e.key === "ArrowDown" ? 1 : -1
    items[(at + step + items.length) % items.length].focus()
  }

  return (
    <div className="sh-rel" onKeyDown={onKeyDown}>
      <button
        ref={bell}
        type="button"
        className="sh-ib"
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="sh-notifications"
        onClick={onToggle}
      >
        <Icons.bell size={18} />
        {unread ? <i className="sh-pip" /> : null}
      </button>
      {open && (
        <div
          ref={panel}
          id="sh-notifications"
          className="sh-pop"
          role="region"
          aria-label="Notifications"
          tabIndex={-1}
        >
          <div className="sh-nt-head">
            <p className="sh-poph">Notifications</p>
            {unread > 0 && (
              <button
                type="button"
                className="sh-nt-all"
                onClick={onMarkAll}
                disabled={marking}
                aria-busy={marking}
              >
                {marking && <Loader variant="inline" label="Marking" />}
                {marking ? "Marking…" : "Mark all read"}
              </button>
            )}
          </div>
          {items.length ? (
            <>
              <ul className="sh-nt-list">
                {items.map((n) => (
                  <li key={n.id}>
                    <Link
                      className={cn("sh-nt", !isRead(n) && "u")}
                      href={n.link || fallbackHref}
                      onClick={() => markOne(n)}
                    >
                      {n.text}
                      <small>
                        {!isRead(n) && <span className="sr-only">Unread. </span>}
                        {timeAgo(n.createdAt)}
                      </small>
                    </Link>
                  </li>
                ))}
              </ul>
              {hasMore && (
                <button
                  type="button"
                  className="sh-nt-all"
                  onClick={more.onClick}
                  disabled={more.busy}
                  aria-busy={more.busy}
                >
                  {more.busy && <Loader variant="inline" label="Loading" />}
                  {more.busy ? "Loading…" : "Load more"}
                </button>
              )}
            </>
          ) : failed ? (
            <div className="sh-nt" role="alert">
              Could not load notifications.
              <button
                type="button"
                className="sh-nt-all"
                onClick={retry.onClick}
                disabled={retry.busy}
                aria-busy={retry.busy || undefined}
              >
                {retry.busy && <Loader variant="inline" label="Retrying" />}
                Try again
              </button>
            </div>
          ) : alerts ? (
            <p className="sh-nt">You are all caught up.</p>
          ) : (
            <div aria-busy="true" aria-label="Loading notifications">
              <Skeleton className="sh-nt-skel" />
              <Skeleton className="sh-nt-skel" />
              <Skeleton className="sh-nt-skel" />
            </div>
          )}
        </div>
      )}
    </div>
  )
}
