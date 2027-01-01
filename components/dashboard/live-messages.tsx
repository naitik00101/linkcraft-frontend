"use client"

/**
 * Two-pane inbox for application conversations. Polls every 15s because there is no websocket in V1.
 */

import * as React from "react"
import type { MessageView } from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { errorMessage, isReportedGlobally } from "@/lib/api/client"
import { useApi } from "@/hooks/use-api"
import { toast } from "@/hooks/use-toast"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Loader } from "@/components/ui/loader"
import { EmptyPlaceholder } from "@/components/empty-placeholder"

const POLL_MS = 15_000

const merge = (shown: MessageView[], fresh: MessageView[]): MessageView[] => {
  const seen = new Set(shown.map((m) => m.id))
  return [...shown, ...fresh.filter((m) => !seen.has(m.id))]
}

/** Message threads, one per application. New messages are fetched every 15 seconds. */
export function LiveMessages() {
  const threads = useApi(() => api.engagement.threads(), [])
  const [selected, setSelected] = React.useState<string | null>(null)
  const [messages, setMessages] = React.useState<MessageView[]>([])
  const [text, setText] = React.useState("")
  const [sending, setSending] = React.useState(false)
  const [loaded, setLoaded] = React.useState(false)
  // The open thread right now, so a reply that arrives after switching is not added to the wrong one.
  const openId = React.useRef<string | undefined>(undefined)
  const bottom = React.useRef<HTMLDivElement>(null)

  const items = threads.data ?? []
  const active = items.find((t) => t.applicationId === selected) ?? items[0]
  const activeId = active?.applicationId

  React.useEffect(() => {
    const app = new URLSearchParams(window.location.search).get("app")
    if (app) setSelected(app)
  }, [])

  React.useEffect(() => {
    openId.current = activeId
    if (!activeId) return
    let current = true
    let latest: string | undefined
    setMessages([])
    setLoaded(false)

    const pull = async () => {
      try {
        const fresh = await api.engagement.messages(activeId, latest)
        if (!current || fresh.length === 0) return
        latest = fresh[fresh.length - 1].createdAt
        setMessages((prev) => merge(prev, fresh))
      } catch {
        /* the next poll retries */
      } finally {
        if (current) setLoaded(true)
      }
    }
    void pull()
    const timer = setInterval(pull, POLL_MS)
    return () => {
      current = false
      clearInterval(timer)
    }
  }, [activeId])

  React.useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" })
  }, [messages.length])

  const send = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!activeId || !text.trim()) return
    setSending(true)
    try {
      const sent = await api.engagement.sendMessage(activeId, text.trim())
      // A poll may have delivered this message already.
      if (openId.current === activeId) setMessages((prev) => merge(prev, [sent]))
      setText("")
    } catch (error) {
      if (!isReportedGlobally(error)) toast(errorMessage(error))
    } finally {
      setSending(false)
    }
  }

  if (threads.loading && !threads.data) return <Loader label="Loading messages" />
  if (threads.error) return <div className="dnote warn">{threads.error}</div>
  if (items.length === 0) {
    return (
      <EmptyPlaceholder className="empty-sm">
        <EmptyPlaceholder.Icon name="msg" />
        <EmptyPlaceholder.Title>No conversations yet</EmptyPlaceholder.Title>
        <EmptyPlaceholder.Description>
          You can message someone once an application or proposal exists between you.
        </EmptyPlaceholder.Description>
      </EmptyPlaceholder>
    )
  }

  return (
    <div className="dp">
      <div className="chat">
        <div className="cl">
          <b className="h">Messages</b>
          {items.map((t) => (
            <button
              type="button"
              key={t.applicationId}
              className={t.applicationId === activeId ? "on" : ""}
              aria-pressed={t.applicationId === activeId}
              onClick={() => setSelected(t.applicationId)}
            >
              <Avatar name={t.peerName || "?"} />
              <div>
                <b style={{ fontWeight: 500 }}>{t.peerName}</b>
                <small>{t.lastMessage || t.subject}</small>
              </div>
            </button>
          ))}
        </div>
        <div className="ct">
          <div className="ch">
            <Avatar name={active.peerName || "?"} />
            <div>
              <b style={{ fontWeight: 500 }}>{active.peerName}</b>
              <small>{active.subject}</small>
            </div>
          </div>
          <div className="cb dm">
            {!loaded ? (
              <Loader label="Loading messages" />
            ) : (
              messages.length === 0 && <span className="sys">No messages yet. Say hello.</span>
            )}
            {messages.map((m) => (
              <div key={m.id} className={m.fromMe ? "me" : "th"}>
                {m.text}
              </div>
            ))}
            <div ref={bottom} />
          </div>
          <form className="ci" onSubmit={send}>
            <Input
              value={text}
              maxLength={2000}
              placeholder="Write a message"
              aria-label="Write a message"
              style={{ flex: 1 }}
              onChange={(e) => setText(e.target.value)}
            />
            <Button
              type="submit"
              size="sm"
              disabled={sending || !text.trim()}
              loading={sending}
            >
              Send
            </Button>
          </form>
        </div>
      </div>
    </div>
  )
}
