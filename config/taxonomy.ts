import type { EmploymentType, NoticePeriod, WorkMode } from "@linkcraft/contracts"

/**
 * Fixed filter vocabularies shared by filters and forms.
 */

export const CATEGORIES = [
  "Design",
  "Engineering",
  "Marketing",
  "Product",
  "Writing",
  "Data",
  "Operations",
] as const

export const EVENT_CATEGORIES = [
  "Meetup",
  "Workshop",
  "Conference",
  "Networking",
  "Pitch night",
  "Hiring",
  "Community",
] as const

export const AVAILABILITY = [
  "Available now",
  "Available soon",
  "Limited availability",
] as const

export const EMPLOYMENT_TYPE_LABELS: Record<EmploymentType, string> = {
  "full-time": "Full-time",
  "part-time": "Part-time",
  contract: "Contract",
  internship: "Internship",
  freelance: "Freelance",
  temporary: "Temporary",
}

export const WORK_MODE_LABELS: Record<WorkMode, string> = {
  remote: "Remote",
  hybrid: "Hybrid",
  "on-site": "On-site",
}

export const NOTICE_PERIOD_LABELS: Record<NoticePeriod, string> = {
  immediate: "Immediately",
  "15-days": "Within 15 days",
  "30-days": "Within 30 days",
  "60-days": "Within 60 days",
  "90-days": "Within 90 days",
}
