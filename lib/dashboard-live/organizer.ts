import type { ApplicationView, EventView, OrgView, Paged, RegistrationView } from "@linkcraft/contracts"
import { createElement } from "react"

import type { Block } from "@/types/dashboard"
import { api } from "@/lib/api/domain"
import { header } from "@/data/dashboard/helpers"
import { OrganizerHome } from "@/components/dashboard/homes/organizer-home"
import { EventForm } from "@/components/dashboard/organizer/event-form"
import { RegistrationsPanel } from "@/components/dashboard/organizer/registrations-panel"

import { act, cell, customView, fmtDate, fmtDateTime, kanban, live, type LiveView } from "./common"
import { needsOrg, orgView } from "./org"

type Registration = RegistrationView & { event: string }

const loadRegistrations = async (events: EventView[]): Promise<Registration[]> => {
  const lists = await Promise.all(
    events.slice(0, 20).map(async (e) =>
      (await api.events.registrations(e.id)).map((r) => ({ ...r, event: e.title }))
    )
  )
  return lists.flat()
}

const siblingView = (view: string): string => window.location.pathname.replace(/[^/]+$/, view)

const goTo = (view: string) => async () => {
  window.location.assign(siblingView(view))
}

const createAction = { label: "Create event", run: goTo("create") }

const noEvents = (text: string): Block[] => [
  { type: "empty", title: "No events yet", text },
]

const eventStatus = (e: EventView): string =>
  e.status === "draft"
    ? "Draft"
    : e.status === "cancelled"
      ? "Cancelled"
      : new Date(e.startsAt).getTime() < Date.now()
        ? "Ended"
        : "Published"

const create = live<OrgView | null>({
  load: () => api.orgs.mine("organizer"),
  build: (org) =>
    needsOrg("organizer", org) ?? [
      header("Create event", "Saved as a draft. Publish it from Manage events when it is ready."),
      {
        type: "custom",
        node: createElement(EventForm, {
          onSaved: () => window.location.assign(siblingView("manage")),
        }),
      },
    ],
})

const readEditId = (): string | null =>
  typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("edit") : null

const setEditId = (id: string | null) => {
  window.history.replaceState(null, "", id ? `?edit=${id}` : window.location.pathname)
}

const manage = live<EventView[]>({
  load: () => api.events.mine(),
  build: (events, ctx) => {
    const editId = readEditId()
    const editing = editId ? events.find((e) => e.id === editId && e.status !== "cancelled") : undefined
    const closeEdit = () => {
      setEditId(null)
      ctx.reload()
    }

    return [
      header("Manage events", "Draft, published or cancelled.", createAction),
      ...(editing
        ? [
            {
              type: "custom" as const,
              node: createElement(EventForm, {
                key: editing.id,
                event: editing,
                onSaved: closeEdit,
                onCancel: closeEdit,
              }),
            },
            { type: "spacer" as const },
          ]
        : []),
      ...(events.length === 0
        ? noEvents("Create your first event. It starts as a draft until you publish it.")
        : [
            {
              type: "table" as const,
              title: "Your events",
              columns: ["Event", "When", "Seats", "Status", ""],
              statusColumn: 3,
              rows: events.map((e) => [
                cell(
                  e.title,
                  [e.mode === "remote" ? "Remote" : "On-site", e.venue || e.city].filter(Boolean).join(" · "),
                  e.status === "draft" ? undefined : `/events/${e.slug}`
                ),
                fmtDateTime(e.startsAt),
                `${Math.min(e.registeredCount, e.capacity)} / ${e.capacity}`,
                eventStatus(e),
                {
                  actions: [
                    ...(e.status === "draft"
                      ? [act("Publish", ctx, () => api.events.publish(e.id), { message: "Published. Registration is open." })]
                      : []),
                    ...(e.status === "cancelled"
                      ? []
                      : [
                          {
                            label: "Edit",
                            variant: "light" as const,
                            run: async () => {
                              setEditId(e.id)
                              ctx.reload()
                              window.scrollTo({ top: 0 })
                            },
                          },
                          act("Cancel", ctx, () => api.events.cancel(e.id), {
                            variant: "light",
                            confirm: `Cancel ${e.title}? Everyone registered is told.`,
                            message: "Event cancelled",
                          }),
                        ]),
                  ],
                },
              ]),
            },
          ]),
    ]
  },
})

const staff = live<{ events: EventView[]; apps: Paged<ApplicationView> }>({
  load: async () => {
    const [events, apps] = await Promise.all([api.events.mine(), api.applications.received({ kind: "staff" })])
    return { events, apps }
  },
  build: ({ events, apps }, ctx) => {
    const withRoles = events.filter((e) => e.staffRoles.length > 0)
    return [
      header("Crew", "Roles you opened inside each event, and the people who applied.", createAction),
      ...(withRoles.length === 0
        ? noEvents("Add crew roles to a draft event from Manage events.")
        : withRoles.map((e) => ({
            type: "panel" as const,
            title: `${e.title} · ${fmtDate(e.startsAt)}`,
            link: e.status === "draft" ? { label: "Edit roles", view: `manage?edit=${e.id}` } : undefined,
            children: [
              {
                type: "table" as const,
                title: "Crew roles",
                columns: ["Role", "Filled", "Pay", "Apply by"],
                rows: e.staffRoles.map((r) => [
                  r.role,
                  `${r.filled} of ${r.slots} filled`,
                  r.pay || "Unpaid",
                  r.deadline ? fmtDate(r.deadline) : "Event day",
                ]),
              },
            ],
          }))),
      { type: "spacer" },
      {
        type: "panel",
        title: `Crew applications · ${apps.total}`,
        link: { label: "Open full list", href: "/dashboard/organizer/applications" },
        children: [kanban(apps.items, ctx, api.applications.setStatus, "organizer")],
      },
    ]
  },
})

const applications = live<Paged<ApplicationView>>({
  load: () => api.applications.received({ kind: "staff" }),
  build: (page, ctx) => [
    header("Crew applications", "Confirming someone uses one of the role's slots."),
    kanban(page.items, ctx, api.applications.setStatus, "organizer"),
  ],
})

const registrations = live<EventView[]>({
  load: () => api.events.mine(),
  build: (events) => [
    header("Registrations", "Who registered for each event, and who is on the waitlist.", {
      label: "Participants",
      variant: "light",
      run: async () => {
        window.location.assign("/dashboard/organizer/participants")
      },
    }),
    ...(events.length === 0
      ? noEvents("Registrations show here once you publish an event.")
      : [
          { type: "custom" as const, node: createElement(RegistrationsPanel, { events }) },
        ]),
  ],
})

const participants = live<Registration[]>({
  load: async () => loadRegistrations(await api.events.mine()),
  build: (regs) => {
    const going = regs.filter((r) => r.status === "registered")
    return [
      header("Participants", "People holding a seat."),
      {
        type: "table",
        title: `${going.length} confirmed`,
        columns: ["Name", "Email", "Event"],
        rows: going.map((r) => [r.name, r.email, r.event]),
      },
    ]
  },
})

export const organizerViews: Record<string, LiveView> = {
  dashboard: customView((ctx) => createElement(OrganizerHome, { user: ctx.user })),
  profile: orgView("organizer"),
  create,
  manage,
  staff,
  applications,
  registrations,
  participants,
}
