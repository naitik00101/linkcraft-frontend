"use client"

import * as React from "react"
import { useSearchParams } from "next/navigation"
import type { AuthUser, LocationView, ProfileView } from "@linkcraft/contracts"

import { AVAILABILITY, CATEGORIES } from "@/config/taxonomy"
import { apiRequest, errorMessage, isReportedGlobally } from "@/lib/api/client"
import { api } from "@/lib/api/domain"
import { shortPlace } from "@/lib/utils"
import { useApi } from "@/hooks/use-api"
import { usePaged } from "@/hooks/use-paged"
import { toast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { Loader } from "@/components/ui/loader"
import { Skeleton } from "@/components/ui/skeleton"
import { Icon } from "@/components/icons"
import { LocationSelect, NO_LOCATION } from "@/components/forms/location-select"
import { PersonCard } from "@/components/kit"
import { ListError, LoadMore } from "@/components/listings/list-state"

import { TalentPanel } from "./talent-panel"

export interface TalentViewProps {
  user: AuthUser
}

interface Filters extends LocationView {
  q: string
  category: string
  availability: string
}

const EMPTY: Filters = { q: "", category: "", availability: "", ...NO_LOCATION }
const viewed = new Set<string>()

function useDebounced<T>(value: T, ms: number) {
  const [debounced, setDebounced] = React.useState(value)
  React.useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), ms)
    return () => clearTimeout(timer)
  }, [value, ms])
  return debounced
}

export function TalentView({ user }: TalentViewProps) {
  const params = useSearchParams()
  const inviteSlug = params.get("invite")
  const inviteListing = params.get("listing")

  const [filters, setFilters] = React.useState<Filters>(EMPTY)
  const query = useDebounced(filters, 300)
  const key = JSON.stringify(query)
  const list = usePaged(
    (page) =>
      api.profiles.freelancers({
        q: query.q.trim(),
        category: query.category || undefined,
        availability: query.availability || undefined,
        country: query.country,
        state: query.state,
        city: query.city.trim(),
        page,
      }),
    key
  )

  const listings = useApi(() => api.listings.mine(), [user.id])
  const sent = useApi(() => api.invites.sent(), [user.id])
  const saves = useApi(() => api.engagement.saves(), [user.id])
  const preset = useApi(
    () =>
      inviteSlug
        ? apiRequest<ProfileView>(`/freelancers/${encodeURIComponent(inviteSlug)}`)
        : Promise.resolve(null),
    [inviteSlug]
  )

  const [picked, setPicked] = React.useState<string | null>(inviteSlug)
  const [added, setAdded] = React.useState<Set<string>>(() => new Set())
  const [savedOverride, setSavedOverride] = React.useState<Map<string, boolean>>(
    () => new Map()
  )
  const [savePending, setSavePending] = React.useState(false)

  const bySlug = React.useMemo(() => {
    const map = new Map(list.items.map((p) => [p.slug, p]))
    if (preset.data && !map.has(preset.data.slug)) map.set(preset.data.slug, preset.data)
    return map
  }, [list.items, preset.data])
  const selected = (picked && bySlug.get(picked)) || list.items[0] || null

  const invitedKeys = React.useMemo(() => {
    const keys = new Set(added)
    for (const i of sent.data ?? []) keys.add(`${i.listing.id}:${i.freelancer.slug}`)
    return keys
  }, [sent.data, added])
  const invitedFor = React.useMemo(() => {
    const ids = new Set<string>()
    if (!selected) return ids
    for (const l of listings.data ?? [])
      if (invitedKeys.has(`${l.id}:${selected.slug}`)) ids.add(l.id)
    return ids
  }, [invitedKeys, listings.data, selected])

  const savedIds = React.useMemo(
    () =>
      new Set(
        (saves.data ?? [])
          .filter((s) => s.targetType === "freelancer")
          .map((s) => s.targetId)
      ),
    [saves.data]
  )
  const isSaved = (id: string) => savedOverride.get(id) ?? savedIds.has(id)

  const selectedSlug = selected?.slug
  React.useEffect(() => {
    if (!selectedSlug || viewed.has(selectedSlug)) return
    viewed.add(selectedSlug)
    api.profiles.recordView(selectedSlug).catch(() => undefined)
  }, [selectedSlug])

  const setFilter = (name: keyof Filters, value: string) =>
    setFilters((prev) => ({
      ...prev,
      [name]: value,
      // A state belongs to its country and a city to its state, so they are cleared together.
      ...(name === "country" ? { state: "", city: "" } : name === "state" ? { city: "" } : {}),
    }))

  const toggleSave = async () => {
    if (!selected || savePending) return
    const id = selected.id
    const next = !isSaved(id)
    const dto = { targetType: "freelancer" as const, targetId: id }
    setSavePending(true)
    setSavedOverride((prev) => new Map(prev).set(id, next))
    try {
      await (next ? api.engagement.save(dto) : api.engagement.unsave(dto))
    } catch (error) {
      setSavedOverride((prev) => new Map(prev).set(id, !next))
      if (!isReportedGlobally(error)) toast(errorMessage(error))
    } finally {
      setSavePending(false)
    }
  }

  const active = (
    [
      ["q", filters.q.trim()],
      ["category", filters.category],
      ["availability", filters.availability],
      ["country", filters.country],
      ["state", filters.state],
      ["city", filters.city.trim()],
    ] as const
  ).filter(([, value]) => value)

  const firstLoad = list.loading && !list.items.length

  return (
    <div className="tl">
      <div className="tl-head">
        <h1>Find talent</h1>
        <p>
          Freelancers who turned on their directory listing. Search by skill,
          availability, category and location.
        </p>
      </div>

      <div className="tl-bar">
        <div className="tl-search">
          <label className="sr-only" htmlFor="tl-q">
            Search freelancers
          </label>
          <Icon name="search" size={18} aria-hidden="true" />
          <input
            id="tl-q"
            className="in"
            type="search"
            autoComplete="off"
            placeholder="Search by skill, name or headline"
            maxLength={100}
            value={filters.q}
            onChange={(e) => setFilter("q", e.target.value)}
          />
        </div>
        <select
          className="in tl-sel"
          aria-label="Availability"
          value={filters.availability}
          onChange={(e) => setFilter("availability", e.target.value)}
        >
          <option value="">Any availability</option>
          {AVAILABILITY.map((a) => (
            <option key={a}>{a}</option>
          ))}
        </select>
        <select
          className="in tl-sel"
          aria-label="Category"
          value={filters.category}
          onChange={(e) => setFilter("category", e.target.value)}
        >
          <option value="">Any category</option>
          {CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <LocationSelect
          idPrefix="tl-loc"
          variant="filter"
          value={{ country: filters.country, state: filters.state, city: filters.city }}
          onValueChange={(place) => setFilters((prev) => ({ ...prev, ...place }))}
        />
      </div>

      <div className="tl-pills">
        <span className="tl-count">
          {firstLoad ? (
            <Loader variant="inline" label="Loading freelancers" />
          ) : (
            `${list.total} freelancer${list.total === 1 ? "" : "s"}`
          )}
        </span>
        {active.map(([name, value]) => (
          <button
            key={name}
            type="button"
            className="tl-pill"
            aria-label={`Remove filter ${value}`}
            onClick={() => setFilter(name, "")}
          >
            <span className="tl-pill-text">{value}</span>
            <Icon name="x" size={14} aria-hidden="true" />
          </button>
        ))}
      </div>

      {list.error && !list.items.length ? (
        <ListError message={list.error} onRetry={list.reload} />
      ) : firstLoad ? (
        <div className="tl-grid">
          <div className="tl-list">
            <Skeleton className="tl-skel" />
            <Skeleton className="tl-skel" />
            <Skeleton className="tl-skel" />
          </div>
        </div>
      ) : !list.items.length && !selected ? (
        <div className="empty">
          <Icon name="search" />
          <h3>No freelancers match</h3>
          <p>Try a different skill, or clear the filters to see everyone.</p>
          <Button onClick={() => setFilters(EMPTY)}>Reset filters</Button>
        </div>
      ) : (
        <div className="tl-grid">
          <div className="tl-list">
            <div className="tl-radios" role="radiogroup" aria-label="Freelancers">
              {list.items.map((p) => (
                <label key={p.slug} className="tl-pick">
                  <input
                    type="radio"
                    className="sr-only"
                    name="tl-person"
                    aria-label={p.name}
                    checked={selected?.slug === p.slug}
                    onChange={() => setPicked(p.slug)}
                  />
                  <PersonCard
                    name={p.name}
                    headline={p.headline}
                    meta={[shortPlace(p)]}
                    skills={p.skills}
                    work={p.projects}
                    badge={p.availability || undefined}
                    available={p.availability === "Available now"}
                    selected={selected?.slug === p.slug}
                  />
                </label>
              ))}
            </div>
            {list.error && <ListError message={list.error} onRetry={list.reload} />}
            {list.hasMore && <LoadMore loading={list.loading} onClick={list.loadMore} />}
          </div>
          {selected && (
            <TalentPanel
              key={`${selected.slug}:${listings.data ? 1 : 0}`}
              person={selected}
              listings={listings.data}
              listingsError={listings.error}
              onRetryListings={listings.reload}
              invitedListingIds={invitedFor}
              onInvited={(listingId) =>
                setAdded((prev) => new Set(prev).add(`${listingId}:${selected.slug}`))
              }
              saved={isSaved(selected.id)}
              savePending={savePending}
              onToggleSave={toggleSave}
              initialListingId={selected.slug === inviteSlug ? inviteListing : null}
            />
          )}
        </div>
      )}
    </div>
  )
}
