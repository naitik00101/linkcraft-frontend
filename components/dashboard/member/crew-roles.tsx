"use client"

import Link from "next/link"
import type { EventView, StaffRoleView } from "@linkcraft/contracts"

import { toEventItem } from "@/lib/adapters"
import { api } from "@/lib/api/domain"
import { fmtDate } from "@/lib/dashboard-live/common"
import { usePaged } from "@/hooks/use-paged"
import { MetaLine } from "@/components/kit"
import { Skeleton } from "@/components/ui/skeleton"
import { EmptyPlaceholder } from "@/components/empty-placeholder"
import { ApplyButton } from "@/components/apply-button"
import { ListError, LoadMore } from "@/components/listings/list-state"

const isOpen = (r: StaffRoleView, now: number) =>
  r.filled < r.slots && (!r.deadline || new Date(r.deadline).getTime() > now)

export function CrewRoles() {
  const events = usePaged((page) => api.events.list({ staff: "true", page }), "crew")
  const now = Date.now()
  const rows = events.items.flatMap((e: EventView) =>
    e.staffRoles.filter((r) => isOpen(r, now)).map((r) => ({ e, r }))
  )

  return (
    <section className="mv-card" aria-labelledby="mv-open-roles">
      <div className="mv-card-head">
        <h2 id="mv-open-roles" className="mv-card-title">
          Open crew roles
        </h2>
      </div>
      {events.error && <ListError message={events.error} onRetry={events.reload} />}
      {events.loading && rows.length === 0 ? (
        <div className="mv-rows" aria-busy="true">
          {[0, 1].map((i) => (
            <Skeleton key={i} className="mv-skel-row" />
          ))}
        </div>
      ) : rows.length === 0 && !events.error ? (
        <EmptyPlaceholder>
          <EmptyPlaceholder.Icon name="userplus" />
          <EmptyPlaceholder.Title>No open crew roles</EmptyPlaceholder.Title>
          <EmptyPlaceholder.Description>Upcoming events with open paid roles show up here.</EmptyPlaceholder.Description>
        </EmptyPlaceholder>
      ) : (
        <ul className="mv-rows">
          {rows.map(({ e, r }) => (
            <li key={`${e.id}:${r.id}`} className="mv-row">
              <div className="mv-row-body">
                <b className="mv-row-title">{r.role}</b>
                <span className="mv-row-sub">
                  <Link href={`/events/${e.slug}`}>{e.title}</Link> · {e.org.name}
                </span>
                <MetaLine
                  items={[
                    `${fmtDate(e.startsAt)} · ${toEventItem(e).city}`,
                    `${r.slots - r.filled} of ${r.slots} spots left`,
                    r.pay,
                  ].filter(Boolean)}
                />
              </div>
              <ApplyButton
                target={{ eventId: e.id, roleId: r.id }}
                label="Apply"
                title={`${r.role} · ${e.title}`}
                gateMessage="Log in to apply for this crew role"
              />
            </li>
          ))}
        </ul>
      )}
      {events.hasMore && <LoadMore loading={events.loading} onClick={events.loadMore} />}
    </section>
  )
}
