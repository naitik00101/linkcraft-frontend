/**
 * Company / organizer page editor and the verification request flow.
 */

import type { OrgKind, OrgView } from "@linkcraft/contracts"

import { CATEGORIES, CITIES } from "@/config/taxonomy"
import { trustLabel } from "@/lib/adapters"
import { api } from "@/lib/api/domain"
import type { Block } from "@/types/dashboard"
import { header } from "@/data/dashboard/helpers"

import { act, live, type ViewCtx } from "./common"

const f = (name: string, label: string, value = "", extra: Record<string, unknown> = {}) => ({
  name,
  label,
  value,
  ...extra,
})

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
      if (org) await api.orgs.update(dto)
      else await api.orgs.create(dto)
      ctx.reload()
      return org ? "Page saved" : "Page created"
    },
  })
  return blocks
}

export const orgView = (kind: OrgKind) =>
  live<OrgView | null>({
    load: () => api.orgs.mine(kind),
    build: (org, ctx) => orgBlocks(kind, org, ctx),
  })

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
      ]
