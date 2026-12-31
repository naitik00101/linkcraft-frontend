"use client"

import * as React from "react"
import Link from "next/link"
import {
  EMAIL_TOPICS,
  type AuthUser,
  type EmailPrefsView,
  type EmailTopic,
  type NotificationsResponse,
} from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { errorMessage } from "@/lib/api/client"
import { cn } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import { useApi } from "@/hooks/use-api"
import { Switch, timeAgo } from "@/components/kit"
import { Button } from "@/components/ui/button"
import { SettingsCard } from "@/components/dashboard/settings/tabs/settings-card"
import { TabState } from "@/components/dashboard/settings/tabs/tab-state"
import { EmptyPlaceholder } from "@/components/empty-placeholder"

export interface NotificationsTabProps {
  user: AuthUser
}

const TOPICS: Record<EmailTopic, { title: string; sub: string }> = {
  applications: { title: "Applications", sub: "New applicants and changes to your applications" },
  messages: { title: "Messages", sub: "New messages in your threads" },
  events: { title: "Events", sub: "Changes and cancellations for events you applied to work at" },
  invites: { title: "Invites", sub: "Invites from companies to apply" },
}

function EmailPrefs({ userId }: { userId: string }) {
  const { data, error, loading, reload } = useApi(
    () => api.engagement.emailPrefs(),
    [userId]
  )
  const [prefs, setPrefs] = React.useState<EmailPrefsView | null>(null)
  const [pending, setPending] = React.useState(false)
  const current = prefs ?? data

  if (!current) {
    return (
      <div className="stx-body">
        <TabState error={loading ? null : error} onRetry={reload} />
      </div>
    )
  }

  const toggle = async (topic: EmailTopic, next: boolean) => {
    const before = current
    setPrefs({ ...before, [topic]: next })
    setPending(true)
    try {
      setPrefs(await api.engagement.updateEmailPrefs({ [topic]: next }))
    } catch (e) {
      setPrefs(before)
      toast(errorMessage(e))
    } finally {
      setPending(false)
    }
  }

  return (
    <ul className="stx-list">
      {EMAIL_TOPICS.map((topic) => (
        <li key={topic} className="stx-pref">
          <span className="stx-hd stx-grow">
            <b>{TOPICS[topic].title}</b>
            <span className="stx-sub">{TOPICS[topic].sub}</span>
          </span>
          <Switch
            id={`ep_${topic}`}
            label={`Email me about ${TOPICS[topic].title.toLowerCase()}`}
            checked={current[topic]}
            disabled={pending}
            onChange={(next) => toggle(topic, next)}
          />
        </li>
      ))}
    </ul>
  )
}

function RecentNotifications({ userId }: { userId: string }) {
  const { data, error, loading, reload } = useApi(
    () => api.engagement.notifications(),
    [userId]
  )
  const [list, setList] = React.useState<NotificationsResponse | null>(null)
  const [marking, setMarking] = React.useState(false)
  const current = list ?? data

  const markAll = async () => {
    if (!current) return
    setMarking(true)
    try {
      await api.engagement.markRead()
      setList({
        ...current,
        unread: 0,
        items: current.items.map((n) => ({ ...n, read: true })),
      })
    } catch (e) {
      toast(errorMessage(e))
    } finally {
      setMarking(false)
    }
  }

  return (
    <SettingsCard
      title="Recent notifications"
      sub={current ? `${current.unread} unread` : undefined}
      aside={
        <Button
          size="sm"
          variant="light"
          onClick={markAll}
          disabled={!current || current.unread === 0 || marking}
        >
          {marking ? "Marking…" : "Mark all read"}
        </Button>
      }
    >
      {!current ? (
        <div className="stx-body">
          <TabState error={loading ? null : error} onRetry={reload} />
        </div>
      ) : current.items.length === 0 ? (
        <EmptyPlaceholder className="empty-sm">
          <EmptyPlaceholder.Icon name="bell" />
          <EmptyPlaceholder.Description>No notifications yet.</EmptyPlaceholder.Description>
        </EmptyPlaceholder>
      ) : (
        <ul className="stx-list">
          {current.items.map((n) => {
            const body = (
              <>
                <span className={cn("stx-dot", n.read && "stx-dot-off")} aria-hidden="true" />
                <span className="stx-grow">{n.text}</span>
                <span className="stx-sub">{timeAgo(n.createdAt, true)}</span>
              </>
            )
            return (
              <li key={n.id} className={cn("stx-item", !n.read && "stx-unread")}>
                {n.link ? (
                  <Link className="stx-item-in" href={n.link}>
                    {body}
                  </Link>
                ) : (
                  <span className="stx-item-in">{body}</span>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </SettingsCard>
  )
}

export function NotificationsTab({ user }: NotificationsTabProps) {
  return (
    <div className="stx-stack">
      <SettingsCard title="Email" sub="Choose which emails LinkCraft sends you.">
        <EmailPrefs userId={user.id} />
      </SettingsCard>
      <RecentNotifications userId={user.id} />
    </div>
  )
}
