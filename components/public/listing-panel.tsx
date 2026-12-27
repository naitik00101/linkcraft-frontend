"use client"

import * as React from "react"
import Link from "next/link"
import {
  WITHDRAWABLE_STATUSES,
  type ApplicationKind,
  type ApplicationView,
  type ListingView,
} from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { errorMessage } from "@/lib/api/client"
import { withNext } from "@/lib/auth/session"
import { toast } from "@/hooks/use-toast"
import { Button, buttonVariants } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { useAuth } from "@/components/auth/auth-provider"
import { ApplyForm } from "@/components/apply-button"
import { Icons } from "@/components/icons"

const COPY = {
  job: { verb: "Apply", noun: "Application", path: "/dashboard/member/applications", list: "Applications" },
  project: { verb: "Send proposal", noun: "Proposal", path: "/dashboard/freelancer/proposals", list: "Proposals" },
  collaboration: { verb: "Express interest", noun: "Application", path: "/dashboard/member/applications", list: "Applications" },
} as const

const STATUS_TEXT: Record<ApplicationView["status"], string> = {
  applied: "Sent",
  shortlisted: "Shortlisted",
  in_conversation: "In conversation",
  hired: "Hired",
  rejected: "Not selected",
  withdrawn: "Withdrawn",
}

async function findApplication(listingId: string, kind: ApplicationKind) {
  for (let page = 1; ; page++) {
    const res = await api.applications.mine({ kind, page })
    const hit = res.items.find((a) => a.target.id === listingId)
    if (hit) return hit
    if (page * res.pageSize >= res.total) return null
  }
}

export function ListingPanel({ listing }: { listing: ListingView }) {
  const { status, user } = useAuth()
  const [application, setApplication] = React.useState<ApplicationView | null>(null)
  const [owner, setOwner] = React.useState(false)
  const [loading, setLoading] = React.useState(true)
  const [withdrawing, setWithdrawing] = React.useState(false)
  const copy = COPY[listing.type]
  const kind: ApplicationKind = listing.type === "project" ? "proposal" : "application"
  const isCompany = Boolean(user?.roles.includes("company"))
  const path = `/opportunities/${listing.id}`

  React.useEffect(() => {
    if (status === "loading") return
    if (status !== "authenticated") {
      setLoading(false)
      return
    }
    let live = true
    setLoading(true)
    const ownOrg = isCompany ? api.orgs.mine("company") : Promise.resolve(null)
    ownOrg
      .then(async (org) => {
        const mine = org?.id === listing.org.id
        const found = mine ? null : await findApplication(listing.id, kind)
        if (!live) return
        setOwner(mine)
        setApplication(found)
      })
      .catch((e) => live && toast(errorMessage(e)))
      .finally(() => live && setLoading(false))
    return () => {
      live = false
    }
  }, [status, isCompany, listing.id, listing.org.id, kind])

  const withdraw = async () => {
    if (!application || withdrawing) return
    if (!window.confirm(`Withdraw your ${copy.noun.toLowerCase()}? You cannot send it again.`)) return
    setWithdrawing(true)
    try {
      setApplication(await api.applications.withdraw(application.id))
      toast(`${copy.noun} withdrawn`)
    } catch (e) {
      toast(errorMessage(e))
    } finally {
      setWithdrawing(false)
    }
  }

  if (loading || status === "loading") {
    return (
      <section className="pb-card" aria-busy="true" aria-label="Loading">
        <Skeleton className="pb-skel" />
      </section>
    )
  }

  if (owner) {
    return (
      <section className="pb-owner" aria-labelledby="pb-owner-h">
        <h2 id="pb-owner-h">
          <Icons.eye size={16} />
          Only {listing.org.name} sees
        </h2>
        <p>This is your listing. Edit it, close it and review applicants in your Company dashboard.</p>
        <Link className={buttonVariants({ size: "sm" })} href="/dashboard/company/opportunities">
          Manage in Company dashboard
        </Link>
      </section>
    )
  }

  if (application) {
    const withdrawn = application.status === "withdrawn"
    return (
      <section className={withdrawn ? "pb-card" : "pb-card pb-done"} role="status" aria-labelledby="pb-sent-h">
        <span className="pb-tile">
          <Icons.check size={18} />
        </span>
        <h2 id="pb-sent-h" className="pb-cht">
          {withdrawn ? `${copy.noun} withdrawn` : `${copy.noun} sent`}
        </h2>
        <p className="pb-mut">
          {withdrawn
            ? `You withdrew it, so ${listing.org.name} no longer sees it.`
            : `${listing.org.name} gets it now. You can follow it in ${copy.list}. Messages open inside the ${copy.noun.toLowerCase()}.`}
        </p>
        {!withdrawn && <p className="pb-status">Status: {STATUS_TEXT[application.status]}</p>}
        <div className="pb-row">
          <Link className={buttonVariants({ size: "sm" })} href={copy.path}>
            Go to {copy.list}
          </Link>
          {WITHDRAWABLE_STATUSES.includes(application.status) && (
            <Button size="sm" variant="ghost" disabled={withdrawing} onClick={withdraw}>
              {withdrawing ? "Withdrawing…" : "Withdraw"}
            </Button>
          )}
        </div>
      </section>
    )
  }

  const closed =
    listing.status !== "open" ||
    (listing.deadline !== null && new Date(listing.deadline).getTime() < Date.now())

  if (closed) {
    return (
      <section className="pb-card" aria-labelledby="pb-closed-h">
        <h2 id="pb-closed-h" className="pb-cht">
          This listing is closed
        </h2>
        <p className="pb-mut">{listing.closeReason || `${listing.org.name} is not taking new applications.`}</p>
      </section>
    )
  }

  if (status !== "authenticated" || !user) {
    return (
      <section className="pb-card" aria-labelledby="pb-in-h">
        <h2 id="pb-in-h" className="pb-cht">
          {copy.verb}
        </h2>
        <p className="pb-mut">Sign in to {copy.verb.toLowerCase()}. You come straight back to this page.</p>
        <Link className={buttonVariants({ size: "lg", block: true })} href={withNext("/login", path)}>
          Sign in to {copy.verb.toLowerCase()}
        </Link>
      </section>
    )
  }

  const proposal = listing.type === "project"
  return (
    <section className="pb-card" aria-labelledby="pb-form-h">
      <div className="pb-head">
        <h2 id="pb-form-h" className="pb-cht">
          {proposal ? "Send a proposal" : copy.verb}
        </h2>
        <span className="pb-mut">As {user.name}{proposal && user.roles.includes("freelancer") ? ", freelancer" : ""}.</span>
      </div>
      <ApplyForm
        target={{ listingId: listing.id }}
        label={copy.verb}
        noteLabel={proposal ? "Your pitch" : "Why are you a good fit?"}
        withLink={!proposal}
        onSent={setApplication}
      >
        {proposal && (
          <p className="pb-note">
            <Icons.idcard size={16} />
            <span>Your public profile, portfolio and services go with it, so there is nothing to attach.</span>
          </p>
        )}
      </ApplyForm>
    </section>
  )
}
