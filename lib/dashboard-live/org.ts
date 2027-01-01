import { createElement } from "react"
import { UpdateOrgSchema, UpsertOrgSchema, type OrgKind, type OrgView } from "@linkcraft/contracts"
import type { ZodType } from "zod"

import { CATEGORIES } from "@/config/taxonomy"
import { trustLabel } from "@/lib/adapters"
import { ApiError } from "@/lib/api/client"
import { api } from "@/lib/api/domain"
import type { Block, FieldDef } from "@/types/dashboard"
import { header } from "@/data/dashboard/helpers"
import { VerifyButton } from "@/components/verify-button"

import { live, locationField, locationValues, navigate, type ViewCtx } from "./common"

/** Checks form values before sending them. Throws the same error type as the API, so messages land under their field. */
export const parse = <T>(schema: ZodType<T>, value: unknown): T => {
  const result = schema.safeParse(value)
  if (!result.success) {
    const issues = result.error.issues.map((i) => ({ path: i.path.join("."), message: i.message }))
    throw new ApiError(issues[0]?.message ?? "Check the form and try again.", 400, issues)
  }
  return result.data
}

const TRUST_TEXT: Record<OrgView["trust"], string> = {
  verified: "This page is verified.",
  pending: "Your page is waiting for an admin to review it.",
  unverified: "Add an about text and a website, then request a review to earn the Verified badge.",
}

const fields = (org: OrgView | null): FieldDef[] => [
  { name: "name", label: "Name", value: org?.name ?? "", required: true, full: true },
  { name: "about", label: "About", value: org?.about ?? "", type: "textarea", full: true },
  { name: "website", label: "Website", value: org?.website ?? "", type: "url" },
  locationField(org),
  {
    name: "category",
    label: "Category",
    value: org?.category ?? "",
    type: "select",
    options: Array.from(new Set(["", ...CATEGORIES, ...(org?.category ? [org.category] : [])])),
  },
]

function orgBlocks(kind: OrgKind, org: OrgView | null, ctx: ViewCtx): Block[] {
  const noun = kind === "company" ? "Company" : "Organizer"
  const path = kind === "company" ? "companies" : "organizers"
  const blocks: Block[] = [header(`${noun} page`, "Your public page. Verified status is granted only after an admin review.")]
  if (org) {
    blocks.push(
      {
        type: "panel",
        title: org.name,
        link: { label: "View public page", href: `/${path}/${org.slug}` },
        children: [
          {
            type: "rows",
            items: [
              [org.name, `/${path}/${org.slug}`, trustLabel(org.trust)],
              ...(org.parent ? [[`Part of ${org.parent.name}`, "Company"] as [string, string]] : []),
            ],
          },
          { type: "text", text: TRUST_TEXT[org.trust] },
          ...(org.trust === "unverified"
            ? [{ type: "custom" as const, node: createElement(VerifyButton, { kind, label: "Request verification", onDone: ctx.reload }) }]
            : []),
        ],
      },
      { type: "spacer" }
    )
  }
  blocks.push({
    type: "form",
    title: org ? "Edit page" : `Create your ${noun.toLowerCase()} page`,
    submitLabel: org ? "Save page" : "Create page",
    fields: fields(org),
    onSubmit: async (v) => {
      const dto = { kind, name: v.name, about: v.about, website: v.website, ...locationValues(v), category: v.category }
      if (org) await api.orgs.update(parse(UpdateOrgSchema, dto))
      else await api.orgs.create(parse(UpsertOrgSchema, dto))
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
        header(kind === "company" ? "Company page needed" : "Organizer page needed"),
        {
          type: "note",
          tone: "warn",
          text: `Create your ${kind} page first. It is required before you can post.`,
        },
        {
          type: "text",
          text: `Set up your ${kind} page to publish ${kind === "company" ? "opportunities" : "events"}.`,
          actions: [
            {
              label: kind === "company" ? "Create company page" : "Create organizer page",
              run: async () => {
                navigate(`/dashboard/${kind}/profile`)
              },
            },
          ],
        },
        { type: "spacer" },
      ]
