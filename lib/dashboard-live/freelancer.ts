import { createElement } from "react"
import type { ApplicationView, MyProfileView, Paged } from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { header } from "@/data/dashboard/helpers"
import { FreelancerHome } from "@/components/dashboard/homes/freelancer-home"
import { FindProjects } from "@/components/dashboard/freelancer/find-projects"
import { ListEditor } from "@/components/dashboard/freelancer/list-editor"

import { cappedNote, customView, live, loadAll, type LiveView } from "./common"
import { applicationsTable } from "./member"
import { profileView } from "./profile"

type Service = MyProfileView["services"][number]

const services = live<MyProfileView>({
  load: () => api.profiles.mine(),
  build: (profile, ctx) => [
    header("Services", "What clients can hire you for. Shown on your public profile."),
    {
      type: "custom",
      node: createElement(ListEditor<Service>, {
        name: "services",
        title: "Your services",
        noun: "service",
        items: profile.services,
        max: 10,
        saveLabel: "Save services",
        savedMessage: "Services saved",
        onSaved: ctx.reload,
        fields: [
          { key: "title", label: "Title", placeholder: "Design system audit" },
          { key: "price", label: "Price", placeholder: "Fixed price" },
          { key: "time", label: "Delivery time", placeholder: "1 week" },
        ],
      }),
    },
  ],
})

const projects = live({
  load: async () => null,
  build: () => [
    header("Find projects", "Open projects and collaborations. Open one to send a proposal."),
    { type: "custom", node: createElement(FindProjects) },
  ],
})

const proposals = live<Paged<ApplicationView>>({
  load: () => loadAll((page) => api.applications.mine({ kind: "proposal", page })),
  build: (page, ctx) => [
    header("Proposals", "Proposals move Sent, Shortlisted, then Accepted."),
    applicationsTable("Your proposals", page.items, ctx, true, "freelancer"),
    ...cappedNote(page),
  ],
})

// Projects are under Proposals and event roles under Event work.
const applications = live<Paged<ApplicationView>>({
  load: () => loadAll((page) => api.applications.mine({ kind: "application", page })),
  build: (page, ctx) => [
    header("Applications", "Jobs and collaborations you applied to. Status changes also arrive as alerts and emails."),
    page.items.length
      ? applicationsTable("Your applications", page.items, ctx, true, "freelancer")
      : { type: "empty", title: "No applications yet", text: "Apply to a job or collaboration from Explore and track it here." },
    ...cappedNote(page),
  ],
})

export const freelancerViews: Record<string, LiveView> = {
  dashboard: customView((ctx) => createElement(FreelancerHome, { user: ctx.user })),
  profile: profileView("Profile and portfolio", true),
  services,
  projects,
  proposals,
  applications,
}
