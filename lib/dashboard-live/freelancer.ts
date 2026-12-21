/**
 * Freelancer dashboard: profile publishing, proposals and availability.
 * Builds live views for freelancers to manage services, browse projects, and track sent proposals.
 */

import type { ApplicationView, ListingView, MyProfileView, OverviewResponse, Paged } from "@linkcraft/contracts"

import type { Block } from "@/types/dashboard"
import { api } from "@/lib/api/domain"
import { firstName } from "@/lib/utils"
import { header } from "@/data/dashboard/helpers"

import { act, cell, comingSoon, fmtDate, lines, live, pipes, statusLabel, type LiveView, type ViewCtx } from "./common"
import { applicationsTable, messagesView, settingsView } from "./member"
import { profileView } from "./profile"

interface Data {
  overview: OverviewResponse
  profile: MyProfileView
  proposals: Paged<ApplicationView>
}

const visibilityBlocks = (profile: MyProfileView, ctx: ViewCtx): Block[] => {
  if (profile.headline.trim() && profile.isPublic) {
    return [
      {
        type: "note",
        text: `Your profile is live in /freelancers (/freelancers/${profile.slug}).`,
      },
    ]
  }
  if (profile.headline.trim()) {
    return [
      {
        type: "note",
        tone: "warn",
        text: "Your profile is currently hidden from /freelancers.",
      },
      {
        type: "panel",
        title: "Freelancers directory",
        link: { label: "Edit profile", view: "profile" },
        children: [
          {
            type: "text",
            text: "Your headline is set. Publish your profile to appear in /freelancers.",
            actions: [
              act("Publish profile", ctx, () => api.profiles.update({ isPublic: true }), {
                message: "Profile is now live in /freelancers",
              }),
            ],
          },
        ],
      },
      { type: "spacer" },
    ]
  }
  return [
    {
      type: "note",
      tone: "warn",
      text: "Your profile is not live in /freelancers yet. Add a headline in Profile and portfolio to appear in search.",
    },
  ]
}

// Freelancer home view combining engagement counts, profile completeness, and recent proposals.
const dashboard = live<Data>({
  load: async () => {
    const [overview, profile, proposals] = await Promise.all([
      api.engagement.overview(),
      api.profiles.mine(),
      api.applications.mine({ kind: "proposal" }),
    ])
    // console.debug("[freelancer-dashboard] loaded", { completeness: profile.completeness, proposals: proposals.total })
    return { overview, profile, proposals }
  },
  build: ({ overview, profile, proposals }, ctx) => [
    header(`Welcome back, ${firstName(ctx.user)}`, "Your profile, proposals and conversations."),
    ...visibilityBlocks(profile, ctx),
    {
      type: "stats",
      items: [
        ["Proposals sent", String(proposals.total)],
        ["Accepted", String(proposals.items.filter((p) => p.status === "hired").length)],
        ["Profile complete", `${profile.completeness}%`],
        ["Unread alerts", String(overview.counts.unread)],
      ],
    },
    {
      type: "panel",
      title: "Recent proposals",
      link: { label: "View all", view: "proposals" },
      children: [
        proposals.items.length
          ? {
              type: "rows",
              items: proposals.items.slice(0, 5).map((a) => [
                a.target.title,
                a.orgName,
                statusLabel(a.status, a.kind),
                fmtDate(a.createdAt),
              ]),
            }
          : { type: "text", text: "No proposals yet. Find a project and send your first one." },
      ],
    },
  ],
})

// Line-based editor for packaged freelancer services displayed on their public profile.
const services = live<MyProfileView>({
  load: () => api.profiles.mine(),
  build: (profile, ctx) => [
    header("My services", "What clients can hire you for. Shown on your public profile."),
    {
      type: "form",
      title: "Services",
      submitLabel: "Save services",
      fields: [
        {
          name: "services",
          label: "One service per line: Title | Price | Delivery time",
          type: "textarea",
          full: true,
          value: profile.services.map((s) => `${s.title} | ${s.price} | ${s.time}`).join("\n"),
        },
      ],
      onSubmit: async (v) => {
        // Parse "Title | Price | Delivery time" lines into structured service objects for the API.
        // console.debug("[freelancer-services] saving services", lines(v.services).length)
        await api.profiles.update({
          services: lines(v.services).map((l) => {
            const [title, price = "", time = ""] = pipes(l)
            return { title, price, time }
          }),
        })
        ctx.reload()
        return "Services saved"
      },
    },
  ],
})

// Lists open freelance project listings so freelancers can jump straight to a proposal.
const projects = live<Paged<ListingView>>({
  load: () => api.listings.list({ type: "project" }),
  build: (page) => [
    header("Find projects", "Open freelance projects. Open one to send a proposal."),
    {
      type: "table",
      title: "Open projects",
      columns: ["Project", "Company", "Category", "Pay", "Mode"],
      rows: page.items.map((l) => [
        cell(l.title, undefined, `/opportunities/${l.id}`),
        l.org.name,
        l.category,
        l.pay || "Not disclosed",
        l.mode,
      ]),
    },
  ],
})

// Table of all proposals submitted by the freelancer and their current review status.
const proposals = live<Paged<ApplicationView>>({
  load: () => api.applications.mine({ kind: "proposal" }),
  build: (page, ctx) => [
    header("Proposals", "Proposals move Sent, Shortlisted, then Accepted."),
    applicationsTable("Your proposals", page.items, ctx, true, "freelancer"),
  ],
})

// Registry mapping freelancer sidebar keys to their live dashboard views.
export const freelancerViews: Record<string, LiveView> = {
  dashboard,
  profile: profileView("Profile and portfolio"),
  services,
  projects,
  proposals,
  active: comingSoon("Active projects"),
  clients: comingSoon("Inquiries and clients"),
  reviews: comingSoon("Reviews", "Reviews appear after a project is completed on LinkCraft."),
  earnings: comingSoon("Earnings", "Payments are not part of the first release."),
  messages: messagesView,
  settings: settingsView,
}
