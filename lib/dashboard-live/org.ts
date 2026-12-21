/**
 * Company / organizer page editor and the verification request flow.
 * Shared across company and organizer dashboards to create, edit, and verify public organization pages.
 */

import type { OrgKind, OrgView } from "@linkcraft/contracts"

import { CATEGORIES, CITIES } from "@/config/taxonomy"
import { trustLabel } from "@/lib/adapters"
import { api } from "@/lib/api/domain"
import type { Block } from "@/types/dashboard"
import { header } from "@/data/dashboard/helpers"

import { act, live, type ViewCtx } from "./common"

// Shorthand builder for form field definitions used in the organization editor.
const f = (name: string, label: string, value = "", extra: Record<string, unknown> = {}) => ({
  name,
  label,
  value,
  ...extra,
})

// Builds the verification status banner and create/edit form blocks for a company or organizer page.
function orgBlocks(kind: OrgKind, org: OrgView | null, ctx: ViewCtx): Block[] {
  const noun = kind === "company" ? "Company" : "Organizer"
  const path = kind === "company" ? "companies" : "organizers"
  const blocks: Block[] = [
    header(`${noun} profile`, "Your public page. Verified status is granted only after an admin review."),
  ]
  if (org) {
    blocks.push(
      {
        type: "rows",
        items: [[org.name, `/${path}/${org.slug}`, trustLabel(org.trust)]],
      },
      {
        type: "text",
        text:
          org.trust === "verified"
            ? "This page is verified."
            : org.trust === "pending"
              ? "Your page is waiting for an admin to review it."
              : "Add an about text and a website, then request a review to earn the Verified badge.",
        actions:
          org.trust === "unverified"
            ? [act("Request verification", ctx, () => api.orgs.requestVerification(kind), { message: "Sent for review" })]
            : [],
      },
      { type: "spacer" }
    )
  }
  blocks.push({
    type: "form",
    title: org ? "Edit page" : `Create your ${noun.toLowerCase()} page`,
    submitLabel: org ? "Save page" : "Create page",
    fields: [
      f("name", "Name", org?.name, { required: true, full: true }),
      f("about", "About", org?.about, { type: "textarea", full: true }),
      f("website", "Website", org?.website, { type: "url" }),
      f("city", "City", org?.city, { type: "select", options: ["", ...CITIES] }),
      f("category", "Category", org?.category, { type: "select", options: ["", ...CATEGORIES] }),
    ],
    onSubmit: async (v) => {
      const dto = { kind, name: v.name, about: v.about, website: v.website, city: v.city, category: v.category }
      // console.debug("[org-profile] submitting org", { kind, isUpdate: !!org, name: v.name })
      if (org) await api.orgs.update(dto)
      else await api.orgs.create(dto)
      ctx.reload()
      return org ? "Page saved" : "Page created"
    },
  })
  return blocks
}

// Creates a live view that loads and edits the current user's company or organizer page.
export const orgView = (kind: OrgKind) =>
  live<OrgView | null>({
    load: () => api.orgs.mine(kind),
    build: (org, ctx) => orgBlocks(kind, org, ctx),
  })

// Returns a warning banner when an organization page is missing, gating posting actions until created.
export const needsOrg = (kind: OrgKind, org: OrgView | null): Block[] | null =>
  org
    ? null
    : [
        header(kind === "company" ? "Company profile needed" : "Organizer profile needed"),
        {
          type: "note",
          tone: "warn",
          text: `Create your ${kind} page first from the Profile view. It is required before you can post.`,
        },
        {
          type: "panel",
          title: kind === "company" ? "Company profile" : "Organizer profile",
          link: { label: "Open profile", view: "profile" },
          children: [
            {
              type: "text",
              text: `Set up your ${kind} profile to publish opportunities and events.`,
              actions: [
                {
                  label: kind === "company" ? "Create company profile" : "Create organizer profile",
                  run: async () => {
                    window.location.assign(`/dashboard/${kind}/profile`)
                  },
                },
              ],
            },
          ],
        },
        { type: "spacer" },
      ]
