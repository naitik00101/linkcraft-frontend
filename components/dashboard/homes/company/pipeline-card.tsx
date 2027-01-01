import { useId } from "react"
import Link from "next/link"
import type { ApplicationStatus } from "@linkcraft/contracts"

import { initials } from "@/lib/utils"
import { statusLabel } from "@/lib/dashboard-live/common"
import { Badge, type BadgeProps } from "@/components/ui/badge"
import { Mark, timeAgo, toneFor } from "@/components/kit"

import { PIPELINE_STAGES, type Pipeline, type PipelineStage } from "./load"
import { EmptyPlaceholder } from "@/components/empty-placeholder"

const STAGE_LABEL: Record<PipelineStage, string> = {
  applied: "Applied",
  shortlisted: "Shortlisted",
  in_conversation: "In conversation",
  rejected: "Rejected",
}

const CHIP: Record<ApplicationStatus, BadgeProps["variant"]> = {
  applied: "secondary",
  shortlisted: "success",
  in_conversation: "default",
  hired: "success",
  rejected: "destructive",
  withdrawn: "secondary",
}

const step = (part: number, total: number) => Math.round((part / total) * 20) * 5

export function PipelineCard({ pipeline }: { pipeline: Pipeline | null }) {
  const titleId = useId()
  const total = pipeline
    ? PIPELINE_STAGES.reduce((sum, s) => sum + pipeline.counts[s], 0)
    : 0

  return (
    <section className="ch-card" aria-labelledby={titleId}>
      <div className="ch-head">
        <h2 className="ch-title" id={titleId}>
          Applicants
        </h2>
        {pipeline && <span className="ch-sub">{pipeline.listing.title}</span>}
      </div>
      {!pipeline ? (
        <EmptyPlaceholder className="empty-sm">
          <EmptyPlaceholder.Icon name="users" />
          <EmptyPlaceholder.Description>Open an opportunity to see its applicants here.</EmptyPlaceholder.Description>
        </EmptyPlaceholder>
      ) : !total && !pipeline.latest.length ? (
        <EmptyPlaceholder className="empty-sm">
          <EmptyPlaceholder.Icon name="users" />
          <EmptyPlaceholder.Description>No applicants yet for {pipeline.listing.title}.</EmptyPlaceholder.Description>
        </EmptyPlaceholder>
      ) : (
        <>
          <div className="ch-pipe">
            {total > 0 && (
              <div className="ch-stack" aria-hidden="true">
                {PIPELINE_STAGES.map(
                  (s) =>
                    pipeline.counts[s] > 0 && (
                      <span key={s} className={`ch-seg ch-seg-${s} ch-w-${step(pipeline.counts[s], total)}`} />
                    )
                )}
              </div>
            )}
            <ul className="ch-legend">
              {PIPELINE_STAGES.map((s) => (
                <li key={s}>
                  <span className={`ch-dot ch-seg-${s}`} aria-hidden="true" />
                  {STAGE_LABEL[s]} {pipeline.counts[s]}
                </li>
              ))}
            </ul>
          </div>
          <ul className="ch-feed">
            {pipeline.latest.map((a) => (
              <li key={a.id} className="ch-item">
                <Mark text={initials(a.applicant.name)} tone={toneFor(a.applicant.name)} size="sm" />
                <span className="ch-grow">
                  <b className="ch-strong">
                    {a.applicant.slug ? (
                      <Link href={`/freelancers/${a.applicant.slug}`}>{a.applicant.name}</Link>
                    ) : (
                      a.applicant.name
                    )}
                  </b>
                  <span className="ch-sub ch-ell">
                    {a.status === "applied"
                      ? `Applied ${timeAgo(a.createdAt)}`
                      : [`Updated ${timeAgo(a.updatedAt)}`, a.contactPhone].filter(Boolean).join(" · ")}
                  </span>
                </span>
                {a.status === "applied" ? (
                  <Link className="btn l sm" href="/dashboard/company/applications">
                    Review
                  </Link>
                ) : (
                  <Badge variant={CHIP[a.status]}>{statusLabel(a.status, a.kind)}</Badge>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
