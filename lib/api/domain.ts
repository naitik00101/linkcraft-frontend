/**
 * Typed endpoint catalogue: one function per backend route, using the shared contracts for request and response types.
 *
 * Every call goes through `apiRequest` (which prefixes `/api`, sends httpOnly cookies, unwraps `{ success, data }`,
 * retries once after `/auth/refresh` on 401, and surfaces global network/5xx/429 toasts).
 *
 * Grouping mirrors the backend modules:
 * - `profiles`     — personal profile reads/updates, self-added roles, public freelancer directory
 * - `orgs`         — company/organizer profile management and verification requests
 * - `listings`     — job/project/collaboration listings (public search + owner CRUD)
 * - `applications` — applying to listings or event staff roles, viewing received apps, status moves
 * - `events`       — public event directory, organizer event CRUD, crew applications per event
 * - `engagement`   — bookmarks, application message threads, notifications, overview counts, abuse reports
 * - `support`      — public contact form
 * - `admin`        — moderation overview, org verification, reports, audit log, user/listing management
 */

import type {
  AddRoleDto,
  AdminUserView,
  AdminVerificationView,
  ApplicationView,
  ApplyBodyDto,
  AuditView,
  CompanyEventsOrgDto,
  ContactBodyDto,
  ContactMessageView,
  EmailPrefsDto,
  EmailPrefsView,
  EventBodyDto,
  EventStatus,
  EventView,
  InviteBodyDto,
  InviteView,
  KeysResponse,
  ListingBodyDto,
  ListingStatus,
  ListingView,
  MessageResponse,
  MessageView,
  MyProfileView,
  NotificationsResponse,
  OrgKind,
  OrgView,
  OverviewResponse,
  Paged,
  ProfileView,
  ProfileViewsResponse,
  ReportStatus,
  ReportView,
  RolePrefsDto,
  RolesResponse,
  SaveBodyDto,
  SaveView,
  ThreadView,
  TrustState,
  UpdateProfileDto,
  UpsertOrgDto,
  OnboardingStatusView,
  SignupRole,
  UserRole,
  VerificationBodyDto,
} from "@linkcraft/contracts"
import type { UpsertOrgSchema } from "@linkcraft/contracts"
import type { z } from "zod"

import { apiRequest } from "@/lib/api/client"

// Shared query-string shape; undefined and empty values are stripped by apiRequest.
type Query = Record<string, string | number | boolean | string[] | undefined>

export interface AdminStats {
  users: number
  events: Record<EventStatus, number>
  listings: Record<ListingStatus, number>
  reports: Record<ReportStatus, number>
  orgs: Record<TrustState, number>
}

// Authenticated GET helper: refreshes expired access cookies and triggers logout if refresh fails.
const get = <T>(path: string, query?: Query, silent?: boolean) =>
  apiRequest<T>(path, { query, auth: true, silent })

// Authenticated mutation helper for POST, PATCH, and DELETE routes.
const send = <T>(
  method: "POST" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
  query?: Query
) => apiRequest<T>(path, { method, body, query, auth: true })

export const api = {
  // User profile & role endpoints.
  profiles: {
    mine: () => get<MyProfileView>("/profiles/me"),
    update: (dto: UpdateProfileDto) =>
      send<MyProfileView>("PATCH", "/profiles/me", dto),
    // Alias used by the onboarding wizard to save initial profile fields.
    updateMe: (dto: UpdateProfileDto) =>
      send<MyProfileView>("PATCH", "/profiles/me", dto),
    completeOnboarding: (role: SignupRole) =>
      send<OnboardingStatusView>("POST", "/me/onboarding/complete", { role }),
    addRole: (role: AddRoleDto["role"]) =>
      send<MessageResponse>("POST", "/me/roles", { role }),
    roles: () => get<RolesResponse>("/me/roles"),
    updateRolePrefs: (dto: RolePrefsDto) =>
      send<RolesResponse>("PATCH", "/me/roles", dto),
    setActiveRole: (role: UserRole) =>
      send<MessageResponse>("POST", "/me/roles/active", { role }),
    profileViews: () => get<ProfileViewsResponse>("/me/profile-views"),
    recordView: (slug: string) =>
      send<MessageResponse>(
        "POST",
        `/freelancers/${encodeURIComponent(slug)}/views`
      ),
    freelancers: (query: Query, signal?: AbortSignal) =>
      apiRequest<Paged<ProfileView>>("/freelancers", { query, signal }),
  },
  // Company and organizer workspace profiles.
  orgs: {
    mine: (kind: OrgKind) => get<OrgView | null>("/orgs/me", { kind }),
    create: (dto: z.input<typeof UpsertOrgSchema>) => send<OrgView>("POST", "/orgs/me", dto),
    createCompanyEvents: (dto: CompanyEventsOrgDto) =>
      send<OrgView>("POST", "/orgs/me/company-events", dto),
    update: (dto: Partial<UpsertOrgDto> & { kind: OrgKind }) =>
      send<OrgView>("PATCH", "/orgs/me", dto),
    requestVerification: (kind: OrgKind, dto: VerificationBodyDto) =>
      send<MessageResponse>("POST", "/orgs/me/verification", dto, {
        kind,
      }),
  },
  // Company invites to listings, and the freelancer's received invites.
  invites: {
    send: (dto: InviteBodyDto) => send<InviteView>("POST", "/invites", dto),
    sent: () => get<InviteView[]>("/me/invites/sent"),
    received: () => get<InviteView[]>("/me/invites"),
    markAllSeen: () => send<MessageResponse>("POST", "/me/invites/seen"),
  },
  // Public listings and company/owner listing management.
  listings: {
    list: (query: Query, signal?: AbortSignal) =>
      apiRequest<Paged<ListingView>>("/listings", { query, signal }),
    mine: () => get<ListingView[]>("/me/listings"),
    create: (dto: ListingBodyDto) =>
      send<ListingView>("POST", "/listings", dto),
    update: (id: string, dto: Partial<ListingBodyDto>) =>
      send<ListingView>("PATCH", `/listings/${id}`, dto),
    close: (id: string, reason: string) =>
      send<ListingView>("POST", `/listings/${id}/close`, { reason }),
  },
  // Applications to listings and event staff roles, plus status transitions.
  applications: {
    applyToListing: (id: string, dto: Partial<ApplyBodyDto>) =>
      send<ApplicationView>("POST", `/listings/${id}/applications`, dto),
    applyToRole: (
      eventId: string,
      roleId: string,
      dto: Partial<ApplyBodyDto>
    ) =>
      send<ApplicationView>(
        "POST",
        `/events/${eventId}/roles/${roleId}/applications`,
        dto
      ),
    mine: (query: Query = {}) =>
      get<Paged<ApplicationView>>("/me/applications", query),
    received: (query: Query = {}) =>
      get<Paged<ApplicationView>>("/me/received-applications", query),
    setStatus: (id: string, status: string) =>
      send<ApplicationView>("PATCH", `/applications/${id}/status`, { status }),
    withdraw: (id: string) =>
      send<ApplicationView>("POST", `/applications/${id}/withdraw`),
  },
  // Event directory, organizer lifecycle, and the crew applications of an event.
  events: {
    list: (query: Query, signal?: AbortSignal) =>
      apiRequest<Paged<EventView>>("/events", { query, signal }),
    mine: () => get<EventView[]>("/me/events"),
    create: (dto: EventBodyDto) => send<EventView>("POST", "/events", dto),
    update: (id: string, dto: Partial<EventBodyDto>) =>
      send<EventView>("PATCH", `/events/${id}`, dto),
    publish: (id: string) => send<EventView>("POST", `/events/${id}/publish`),
    cancel: (id: string) => send<EventView>("POST", `/events/${id}/cancel`),
    applications: (id: string) =>
      get<Paged<ApplicationView>>(`/events/${id}/applications`),
  },
  // Bookmarks, messaging, notifications, dashboard counts, and content reports.
  engagement: {
    emailPrefs: () => get<EmailPrefsView>("/me/email-prefs"),
    updateEmailPrefs: (dto: EmailPrefsDto) =>
      send<EmailPrefsView>("PATCH", "/me/email-prefs", dto),
    keys: () => get<KeysResponse>("/me/keys", undefined, true),
    save: (dto: SaveBodyDto) => send<{ saved: true }>("POST", "/saves", dto),
    unsave: (dto: SaveBodyDto) =>
      send<{ saved: false }>("DELETE", "/saves", undefined, dto),
    saves: () => get<SaveView[]>("/me/saves"),
    threads: () => get<ThreadView[]>("/me/threads"),
    messages: (applicationId: string, after?: string) =>
      get<MessageView[]>(
        `/applications/${applicationId}/messages`,
        { after },
        true
      ),
    sendMessage: (applicationId: string, text: string) =>
      send<MessageView>("POST", `/applications/${applicationId}/messages`, {
        text,
      }),
    notifications: (before?: string) =>
      get<NotificationsResponse>("/me/notifications", { before }, true),
    markRead: () => send<MessageResponse>("POST", "/me/notifications/read"),
    markOneRead: (id: string) =>
      send<MessageResponse>("POST", `/me/notifications/${id}/read`),
    overview: () => get<OverviewResponse>("/me/overview"),
    report: (dto: {
      targetType: "listing" | "event" | "profile" | "organization"
      targetId: string
      reason: string
    }) => send<MessageResponse>("POST", "/reports", dto),
    contact: (dto: ContactBodyDto) =>
      apiRequest<MessageResponse>("/contact", { method: "POST", body: dto }),
  },
  // Public contact form; no account needed.
  support: {
    contact: (dto: ContactBodyDto) =>
      apiRequest<MessageResponse>("/contact", { method: "POST", body: dto }),
  },
  // Admin-only moderation, verification, and audit endpoints.
  admin: {
    overview: () => get<Record<string, number>>("/admin/overview"),
    verifications: () => get<AdminVerificationView[]>("/admin/verifications"),
    verify: (id: string) => send<OrgView>("POST", `/admin/orgs/${id}/verify`),
    reject: (id: string) => send<OrgView>("POST", `/admin/orgs/${id}/reject`),
    reports: (query: Query = {}) =>
      get<Paged<ReportView>>("/admin/reports", query),
    resolve: (
      id: string,
      action: "resolve" | "dismiss" | "remove",
      note = ""
    ) =>
      send<MessageResponse>("POST", `/admin/reports/${id}/resolve`, {
        action,
        note,
      }),
    audit: (query: Query = {}) => get<Paged<AuditView>>("/admin/audit", query),
    users: (query: Query = {}) =>
      get<Paged<AdminUserView>>("/admin/users", query),
    orgsList: (query: Query = {}) => get<Paged<OrgView>>("/admin/orgs", query),
    listings: (query: Query = {}) =>
      get<Paged<ListingView>>("/admin/listings", query),
    contactMessages: (query: Query = {}) =>
      get<Paged<ContactMessageView>>("/admin/contact-messages", query),
    markHandled: (id: string) =>
      send<MessageResponse>("POST", `/admin/contact-messages/${id}/handled`),
    removeListing: (id: string) =>
      send<MessageResponse>("POST", `/admin/listings/${id}/remove`),
    events: (query: Query = {}) =>
      get<Paged<EventView>>("/admin/events", query),
    cancelEvent: (id: string) =>
      send<EventView>("POST", `/admin/events/${id}/cancel`),
    stats: () => get<AdminStats>("/admin/stats"),
  },
}
