/**
 * Organizer dashboard: create events, staff roles, registrations and staff applicants.
 */

import type { ApplicationView, EventView, OrgView, Paged, RegistrationView } from "@linkcraft/contracts"

import { CITIES, EVENT_CATEGORIES } from "@/config/taxonomy"
import { api } from "@/lib/api/domain"
import { header } from "@/data/dashboard/helpers"

import { act, cell, comingSoon, fmtDate, fmtDateTime, kanban, lines, live, pipes, type LiveView } from "./common"
import { messagesView, settingsView } from "./member"
import { needsOrg, orgView } from "./org"

type Registration = RegistrationView & { event: string }

const loadRegistrations = async (events: EventView[]): Promise<Registration[]> => {
  const lists = await Promise.all(
    events.slice(0, 20).map(async (e) => (await api.events.registrations(e.id)).map((r) => ({ ...r, event: e.title })))
  )
  return lists.flat()
}

const dashboard = live<{ events: EventView[]; apps: Paged<ApplicationView> }>({
  load: async () => {
    const [events, apps] = await Promise.all([api.events.mine(), api.applications.received({ kind: "staff" })])
    return { events, apps }
  },
  build: ({ events, apps }, ctx) => [
    header(`Welcome, ${ctx.user.name.split(" ")[0]}`, "Your events, registrations and staff applicants."),
    {
      type: "stats",
      items: [
        ["Published events", String(events.filter((e) => e.status === "published").length)],
        ["Registered", String(events.reduce((n, e) => n + e.registeredCount, 0))],
        ["Staff applicants", String(apps.total)],
        ["Drafts", String(events.filter((e) => e.status === "draft").length)],
      ],
    },
  ],
})

const create = live<OrgView | null>({
  load: () => api.orgs.mine("organizer"),
  build: (org, ctx) =>
    needsOrg("organizer", org) ?? [
      header("Create event", "Saved as a draft. Publish it from Manage events when it is ready."),
      {
        type: "form",
        title: "New event",
        submitLabel: "Save draft",
        fields: [
          { name: "title", label: "Title", required: true, full: true },
          { name: "about", label: "About", type: "textarea", required: true, full: true },
          { name: "startsAt", label: "Starts", type: "datetime-local", required: true },
          { name: "capacity", label: "Seats", type: "number", required: true, value: "50" },
          { name: "mode", label: "Format", type: "select", options: ["on-site", "remote"], value: "on-site" },
          { name: "category", label: "Category", type: "select", options: [...EVENT_CATEGORIES], value: EVENT_CATEGORIES[0] },
          { name: "city", label: "City", type: "select", options: ["", ...CITIES] },
          { name: "venue", label: "Venue" },
          {
            name: "staff",
            label: "Staff roles (one per line: Role | Slots | Pay)",
            type: "textarea",
            full: true,
          },
          {
            name: "schedule",
            label: "Schedule (one per line: Time | What)",
            type: "textarea",
            full: true,
          },
        ],
        onSubmit: async (v) => {
          await api.events.create({
            title: v.title,
            about: v.about,
            startsAt: new Date(v.startsAt),
            capacity: Number(v.capacity),
            mode: v.mode as "on-site",
            category: v.category,
            city: v.city,
            venue: v.venue,
            staffRoles: lines(v.staff).map((l) => {
              const [role, slots = "1", pay = ""] = pipes(l)
              return { role, slots: Number(slots) || 1, pay }
            }),
            schedule: lines(v.schedule).map((l) => {
              const [time, what = ""] = pipes(l)
              return { time, what }
            }),
          })
          ctx.reload()
          return "Draft saved. Publish it from Manage events."
        },
      },
    ],
})

const manage = live<EventView[]>({
  load: () => api.events.mine(),
  build: (events, ctx) => [
    header("Manage events"),
    {
      type: "table",
      title: "Your events",
      columns: ["Event", "When", "Seats", "Status", ""],
      statusColumn: 3,
      rows: events.map((e) => [
        cell(e.title, e.city, e.status === "published" ? `/events/${e.slug}` : undefined),
        fmtDateTime(e.startsAt),
        `${Math.min(e.registeredCount, e.capacity)} / ${e.capacity}`,
        e.status === "published" ? "Published" : e.status === "draft" ? "Draft" : "Cancelled",
        {
          actions: [
            ...(e.status === "draft"
              ? [act("Publish", ctx, () => api.events.publish(e.id), { message: "Published. Registration is open." })]
              : []),
            ...(e.status !== "cancelled"
              ? [
                  act("Cancel", ctx, () => api.events.cancel(e.id), {
                    variant: "light",
                    confirm: "Cancel this event?",
                    message: "Event cancelled",
                  }),
                ]
              : []),
          ],
        },
      ]),
    },
  ],
})

const staff = live<EventView[]>({
  load: () => api.events.mine(),
  build: (events) => [
    header("Staff requirements", "Roles you opened inside each event."),
    {
      type: "table",
      title: "Roles",
      columns: ["Event", "Role", "Filled", "Pay", "Apply by"],
      rows: events.flatMap((e) =>
        e.staffRoles.map((r) => [
          e.title,
          r.role,
          `${r.filled} / ${r.slots}`,
          r.pay || "Unpaid",
          r.deadline ? fmtDate(r.deadline) : "Event day",
        ])
      ),
    },
  ],
})

const applications = live<Paged<ApplicationView>>({
  load: () => api.applications.received({ kind: "staff" }),
  build: (page, ctx) => [
    header("Applications", "Staff applicants. Confirming a role uses one of its slots."),
    kanban(page.items, ctx, api.applications.setStatus),
  ],
})

const registrations = live<Registration[]>({
  load: async () => loadRegistrations(await api.events.mine()),
  build: (regs) => [
    header("Registrations"),
    {
      type: "table",
      title: "Everyone who registered",
      columns: ["Name", "Email", "Event", "Registered", "Status"],
      statusColumn: 4,
      rows: regs.map((r) => [r.name, r.email, r.event, fmtDate(r.createdAt), r.status === "registered" ? "Registered" : "Waitlist"]),
    },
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
  dashboard,
  profile: orgView("organizer"),
  create,
  manage,
  staff,
  applications,
  registrations,
  participants,
  reports: comingSoon("Reports"),
  messages: messagesView,
  settings: settingsView,
}

