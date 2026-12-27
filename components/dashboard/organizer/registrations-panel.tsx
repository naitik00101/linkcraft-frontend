"use client"

import * as React from "react"
import type { EventView, RegistrationStatus } from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { fmtDate, registrationStatusLabel } from "@/lib/dashboard-live/common"
import { useApi } from "@/hooks/use-api"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { DataTable } from "@/components/dashboard/data-table"
import { StatGrid } from "@/components/dashboard/stat-grid"

export function RegistrationsPanel({ events }: { events: EventView[] }) {
  const [eventId, setEventId] = React.useState(
    () => (events.find((e) => e.status === "published") ?? events[0]).id
  )
  const event = events.find((e) => e.id === eventId) ?? events[0]
  const { data, error, loading, reload } = useApi(() => api.events.registrations(event.id), [event.id])

  const counts: Record<RegistrationStatus, number> = { registered: 0, waitlist: 0, cancelled: 0 }
  for (const r of data ?? []) counts[r.status] += 1

  return (
    <>
      <div className="ov-pick">
        <Label htmlFor="ov_event">Event</Label>
        <Select id="ov_event" value={event.id} onChange={(e) => setEventId(e.target.value)}>
          {events.map((e) => (
            <option key={e.id} value={e.id}>
              {e.title} · {fmtDate(e.startsAt)}
            </option>
          ))}
        </Select>
      </div>
      {error ? (
        <div className="dnote warn" role="alert">
          {error} <Button size="sm" onClick={reload}>Try again</Button>
        </div>
      ) : loading && !data ? (
        <p className="mut">Loading…</p>
      ) : (
        <>
          <StatGrid
            items={[
              ["Seats taken", `${counts.registered} / ${event.capacity}`],
              ["Waitlist", String(counts.waitlist)],
              ["Cancelled", String(counts.cancelled)],
            ]}
          />
          <DataTable
            title={`Registrations · ${event.title}`}
            columns={["Name", "Email", "Registered", "Status", ""]}
            statusColumn={3}
            searchPlaceholder="Search by name or email"
            rows={(data ?? []).map((r) => [
              r.name,
              r.email,
              fmtDate(r.createdAt),
              registrationStatusLabel(r.status),
              {
                actions:
                  r.status === "cancelled"
                    ? []
                    : [
                        {
                          label: "Cancel registration",
                          variant: "light",
                          confirm: `Cancel ${r.name}'s registration?`,
                          run: async () => {
                            await api.events.cancelRegistration(event.id, r.id)
                            reload()
                            return "Registration cancelled"
                          },
                        },
                      ],
              },
            ])}
          />
        </>
      )}
    </>
  )
}
