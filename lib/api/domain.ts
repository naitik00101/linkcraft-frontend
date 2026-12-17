/**
 * Typed endpoint catalogue: one function per backend route, using the shared contracts for request and response types.
 */

import type {
  AddRoleDto,
  AdminUserView,
  ApplicationView,
  ApplyBodyDto,
  AuditView,
  EventBodyDto,
  EventView,
  KeysResponse,
  ListingBodyDto,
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
  RegistrationBodyDto,
  RegistrationView,
  ReportView,
  SaveBodyDto,
  SaveView,
  ThreadView,
  UpdateProfileDto,
  UpsertOrgDto,
} from "@linkcraft/contracts"

import { apiRequest } from "@/lib/api/client"

type Query = Record<string, string | number | boolean | string[] | undefined>
const get = <T>(path: string, query?: Query, silent?: boolean) =>
  apiRequest<T>(path, { query, auth: true, silent })
const send = <T>(
  method: "POST" | "PATCH" | "DELETE",
  path: string,
  body?: unknown,
  query?: Query
) => apiRequest<T>(path, { method, body, query, auth: true })

export const api = {
  profiles: {
    mine: () => get<MyProfileView>("/profiles/me"),
    update: (dto: UpdateProfileDto) =>
      send<MyProfileView>("PATCH", "/profiles/me", dto),
    addRole: (role: AddRoleDto["role"]) =>
      send<MessageResponse>("POST", "/me/roles", { role }),
    freelancers: (query: Query) =>
      apiRequest<Paged<ProfileView>>("/freelancers", { query }),
  },
  orgs: {
    mine: (kind: OrgKind) => get<OrgView | null>("/orgs/me", { kind }),
    create: (dto: UpsertOrgDto) => send<OrgView>("POST", "/orgs/me", dto),
    update: (dto: Partial<UpsertOrgDto> & { kind: OrgKind }) =>
      send<OrgView>("PATCH", "/orgs/me", dto),
    requestVerification: (kind: OrgKind) =>
      send<MessageResponse>("POST", "/orgs/me/verification", undefined, {
        kind,
      }),
  },
  listings: {
    list: (query: Query) =>
      apiRequest<Paged<ListingView>>("/listings", { query }),
    mine: () => get<ListingView[]>("/me/listings"),
    create: (dto: ListingBodyDto) =>
      send<ListingView>("POST", "/listings", dto),
    close: (id: string, reason: string) =>
      send<ListingView>("POST", `/listings/${id}/close`, { reason }),
  },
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
  events: {
    list: (query: Query) => apiRequest<Paged<EventView>>("/events", { query }),
    mine: () => get<EventView[]>("/me/events"),
    create: (dto: EventBodyDto) => send<EventView>("POST", "/events", dto),
    publish: (id: string) => send<EventView>("POST", `/events/${id}/publish`),
    cancel: (id: string) => send<EventView>("POST", `/events/${id}/cancel`),
    register: (id: string, dto: RegistrationBodyDto) =>
      apiRequest<RegistrationView>(`/events/${id}/registrations`, {
        method: "POST",
        body: dto,
      }),
    registrations: (id: string) =>
      get<RegistrationView[]>(`/events/${id}/registrations`),
    applications: (id: string) =>
      get<Paged<ApplicationView>>(`/events/${id}/applications`),
    myRegistrations: () =>
      get<(RegistrationView & { event: EventView })[]>("/me/registrations"),
  },
  engagement: {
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
    notifications: () =>
      get<NotificationsResponse>("/me/notifications", undefined, true),
    markRead: () => send<MessageResponse>("POST", "/me/notifications/read"),
    overview: () => get<OverviewResponse>("/me/overview"),
    report: (dto: {
      targetType: "listing" | "event" | "profile" | "organization"
      targetId: string
      reason: string
    }) => send<MessageResponse>("POST", "/reports", dto),
  },
  admin: {
    overview: () => get<Record<string, number>>("/admin/overview"),
    verifications: () => get<OrgView[]>("/admin/verifications"),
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
    removeListing: (id: string) =>
      send<MessageResponse>("POST", `/admin/listings/${id}/remove`),
  },
}
