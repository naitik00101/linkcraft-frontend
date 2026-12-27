"use client"

import * as React from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  EVENT_MODES,
  landingRole,
  type EventMode,
  type SignupRole,
} from "@linkcraft/contracts"

import { AVAILABILITY, CATEGORIES, EVENT_CATEGORIES } from "@/config/taxonomy"
import { api } from "@/lib/api/domain"
import { errorMessage, isReportedGlobally } from "@/lib/api/client"
import { firstName } from "@/lib/utils"
import { withNext } from "@/lib/auth/session"
import { toast } from "@/hooks/use-toast"
import { useAuth } from "@/components/auth/auth-provider"
import { Button, buttonVariants } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { LocationSelect } from "@/components/forms/location-select"
import { ListError } from "@/components/listings/list-state"
import { Icon, Icons, type IconName } from "@/components/icons"
import { RoleIcon, roleLabel, Steps, Switch } from "@/components/kit"
import { Logo } from "@/components/site-header"

interface RoleMeta {
  tools: { icon: IconName; label: string; href: string }[]
  hiddenNote: string
}

const ROLE_SUMMARY: Record<SignupRole, RoleMeta> = {
  member: {
    tools: [
      { icon: "briefcase", label: "Jobs for you", href: "/dashboard/member/jobs" },
      { icon: "file", label: "Applications", href: "/dashboard/member/applications" },
      { icon: "userplus", label: "Crew and volunteer", href: "/dashboard/member/crew" },
    ],
    hiddenNote: "Not shown: posting jobs, applicant pipelines, or organizer tools.",
  },
  freelancer: {
    tools: [
      { icon: "idcard", label: "Profile and portfolio", href: "/dashboard/freelancer/profile" },
      { icon: "layers", label: "Services, up to 10", href: "/dashboard/freelancer/services" },
      { icon: "search", label: "Find projects", href: "/dashboard/freelancer/projects" },
      { icon: "send", label: "Proposals", href: "/dashboard/freelancer/proposals" },
    ],
    hiddenNote:
      "Not shown: job posting, the applicants board, company page tools and event tools.",
  },
  company: {
    tools: [
      { icon: "building", label: "Company page", href: "/dashboard/company/profile" },
      { icon: "briefcase", label: "Opportunities & hiring", href: "/dashboard/company/opportunities" },
      { icon: "users", label: "Applicants", href: "/dashboard/company/applications" },
      { icon: "search", label: "Find talent", href: "/dashboard/company/talent" },
    ],
    hiddenNote: "Not shown: freelancer services or standalone organizer tools unless added.",
  },
  organizer: {
    tools: [
      { icon: "building", label: "Organizer page", href: "/dashboard/organizer/profile" },
      { icon: "calendar", label: "Manage events", href: "/dashboard/organizer/manage" },
      { icon: "list", label: "Registrations", href: "/dashboard/organizer/registrations" },
      { icon: "userplus", label: "Crew", href: "/dashboard/organizer/staff" },
    ],
    hiddenNote: "Not shown: job posting or freelancer service tools.",
  },
}

const SHARED_PILLS: { icon: IconName; label: string }[] = [
  { icon: "search", label: "Explore" },
  { icon: "ticket", label: "Events" },
  { icon: "msg", label: "Messages" },
  { icon: "bookmark", label: "Saved" },
  { icon: "flag", label: "Report" },
]

export function OnboardingWizard() {
  const router = useRouter()
  const { user, status } = useAuth()

  const activeRole: SignupRole = React.useMemo(() => {
    if (!user) return "member"
    const landing = landingRole(user)
    return landing === "admin" ? "member" : landing
  }, [user])

  const [step, setStep] = React.useState(0)
  const [done, setDone] = React.useState<[boolean, boolean, boolean]>([
    false,
    false,
    false,
  ])
  const [saving, setSaving] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)
  const [loadError, setLoadError] = React.useState<string | null>(null)

  // Shared member / freelancer fields
  const [headline, setHeadline] = React.useState("")
  const [city, setCity] = React.useState("")
  const [bio, setBio] = React.useState("")
  const [skills, setSkills] = React.useState("")
  const [category, setCategory] = React.useState<string>(CATEGORIES[0])
  const [availability, setAvailability] = React.useState<string>(AVAILABILITY[0])
  const [svcTitle, setSvcTitle] = React.useState("")
  const [svcPrice, setSvcPrice] = React.useState("")
  const [svcTime, setSvcTime] = React.useState("")
  const [isPublic, setIsPublic] = React.useState(false)

  // Company / Organizer org fields
  const [orgExists, setOrgExists] = React.useState(false)
  const [orgName, setOrgName] = React.useState("")
  const [orgCity, setOrgCity] = React.useState("")
  const [orgWebsite, setOrgWebsite] = React.useState("")
  const [orgAbout, setOrgAbout] = React.useState("")
  const [orgCategory, setOrgCategory] = React.useState("Design")

  // First event draft fields (organizer)
  const [eventId, setEventId] = React.useState<string | null>(null)
  const [evTitle, setEvTitle] = React.useState("")
  const [evAbout, setEvAbout] = React.useState("")
  const [evStartsAt, setEvStartsAt] = React.useState(() => {
    const d = new Date(Date.now() + 7 * 86_400_000)
    d.setMinutes(0, 0, 0)
    return d.toISOString().slice(0, 16)
  })
  const [evCapacity, setEvCapacity] = React.useState("60")
  const [evMode, setEvMode] = React.useState<EventMode>("on-site")
  const [evCategory, setEvCategory] = React.useState<string>(EVENT_CATEGORIES[0])

  React.useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(withNext("/login", "/onboarding"))
    }
  }, [status, router])

  const load = React.useCallback(() => {
    if (!user) return
    if (activeRole === "member" || activeRole === "freelancer") {
      api.profiles
        .mine()
        .then((p) => {
          setHeadline(p.headline)
          setCity(p.city)
          setBio(p.about)
          setSkills(p.skills.join(", "))
          if (p.category) setCategory(p.category)
          if (p.availability) setAvailability(p.availability)
          if (p.services[0]) {
            setSvcTitle(p.services[0].title)
            setSvcPrice(p.services[0].price)
            setSvcTime(p.services[0].time)
          }
          setIsPublic(p.isPublic)
          if (activeRole === "freelancer") {
            setDone([
              Boolean(p.headline.trim()),
              p.services.length > 0,
              p.isPublic,
            ])
          } else {
            setDone([
              Boolean(p.headline.trim()),
              p.skills.length > 0 || Boolean(p.about.trim()),
              false,
            ])
          }
        })
        .catch((err) => setLoadError(errorMessage(err)))
      return
    }

    const kind = activeRole === "company" ? "company" : "organizer"
    api.orgs
      .mine(kind)
      .then((org) => {
        if (!org) return
        setOrgExists(true)
        setOrgName(org.name)
        setOrgCity(org.city)
        setOrgWebsite(org.website)
        setOrgAbout(org.about)
        if (org.category) setOrgCategory(org.category)
        setDone((prev) => [true, prev[1], prev[2]])
      })
      .catch((err) => setLoadError(errorMessage(err)))
  }, [user, activeRole])

  React.useEffect(load, [load])

  const markDone = (idx: 0 | 1 | 2, nextStep?: number) => {
    setDone((prev) => {
      const next: [boolean, boolean, boolean] = [...prev] as [boolean, boolean, boolean]
      next[idx] = true
      return next
    })
    if (typeof nextStep === "number") setStep(nextStep)
  }

  const runSave = async (fn: () => Promise<void>) => {
    setError(null)
    setSaving(true)
    try {
      await fn()
    } catch (err) {
      if (!isReportedGlobally(err)) setError(errorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  if (status !== "authenticated" || !user) {
    return (
      <div className="lc-onb-shell" aria-busy="true">
        <p className="mut">Loading…</p>
      </div>
    )
  }

  const dashboardHref = `/dashboard/${landingRole(user)}`
  const doneCount = done.filter(Boolean).length
  const meta = ROLE_SUMMARY[activeRole]
  const nameFirst = firstName(user)

  const stepsForRole: { title: string; summary?: string }[] =
    activeRole === "member"
      ? [
          {
            title: "Add your headline and city",
            summary: headline || "One line so teams know what you do.",
          },
          {
            title: "Add skills and a short bio",
            summary: skills || "Comma-separated skills improve job matching.",
          },
          {
            title: "Browse open jobs, projects and events",
            summary: "Explore live roles or jump straight to your Home.",
          },
        ]
      : activeRole === "freelancer"
        ? [
            {
              title: "Add your headline",
              summary: headline || "One line describing your craft.",
            },
            {
              title: "Add at least one service",
              summary: svcTitle
                ? `${svcTitle}${svcPrice ? ` · ${svcPrice}` : ""}`
                : "Up to 10. Each shows a price and delivery time on your profile.",
            },
            {
              title: "Turn on your directory listing",
              summary:
                "Companies find you in Find talent only while this is on. You can turn it off any time.",
            },
          ]
        : activeRole === "company"
          ? [
              {
                title: "Create your company page",
                summary: orgExists ? orgName : "Public profile shown on all your listings.",
              },
              {
                title: "Request verified review",
                summary: "Verified companies earn higher applicant trust.",
              },
              {
                title: "Post your first opportunity",
                summary: "Share a job, freelance project or collaboration.",
              },
            ]
          : [
              {
                title: "Create your organizer page",
                summary: orgExists ? orgName : "Your event group's public home.",
              },
              {
                title: "Create your first event draft",
                summary: evTitle || "Set title, date, format and seat capacity.",
              },
              {
                title: "Publish your event",
                summary: "Open registration and waitlist immediately.",
              },
            ]

  return (
    <div className="lc-onb-shell">
      <header className="lc-setup-top">
        <div className="lc-setup-top-left">
          <Logo />
          <Steps
            steps={[
              "Account",
              "Verify email",
              `Set up ${roleLabel(activeRole)}`,
            ]}
            current={2}
          />
        </div>
        <Link href={dashboardHref} className="lnk lc-auth-link">
          Skip to my dashboard
        </Link>
      </header>

      <main id="main" className="lc-onb-main">
        <div className="lc-onb-head">
          <span className="lc-eyebrow">First login · 3 steps</span>
          <h1>
            Welcome, {nameFirst}. Let&apos;s set up {roleLabel(activeRole)}.
          </h1>
          <p>Three steps and you are ready. The checklist stays on your Home until it is done.</p>
        </div>

        {loadError && (
          <ListError
            message={loadError}
            onRetry={() => {
              setLoadError(null)
              load()
            }}
          />
        )}

        {error && (
          <p className="form-err" role="alert">
            {error}
          </p>
        )}

        <div className="lc-onb-grid">
          <section className="lc-onb-steps">
            {stepsForRole.map((item, idx) => {
              const isDone = done[idx]
              const isOpen = step === idx
              const isFreelancerToggle = activeRole === "freelancer" && idx === 2

              return (
                <div
                  key={item.title}
                  className={`lc-step-card${isOpen ? " on" : ""}`}
                >
                  <div className="lc-step-top">
                    <span
                      className={`lc-step-badge${isDone ? " done" : isOpen ? " on" : ""}`}
                    >
                      {isDone ? <Icons.check size={15} /> : idx + 1}
                    </span>
                    <div className="lc-step-title-wrap">
                      <div className="lc-step-title-row">
                        <h2>{item.title}</h2>
                        {isDone && <span className="k-chip-done chip gr">Done</span>}
                      </div>
                      {item.summary && <p className="lc-step-summary">{item.summary}</p>}
                    </div>
                    {isFreelancerToggle ? (
                      <Switch
                        label="Turn on your directory listing"
                        checked={isPublic}
                        disabled={saving}
                        onChange={(checked) => {
                          setIsPublic(checked)
                          void runSave(async () => {
                            try {
                              await api.profiles.updateMe({ isPublic: checked })
                            } catch (err) {
                              setIsPublic(!checked)
                              throw err
                            }
                            setDone((prev) => [prev[0], prev[1], checked])
                            toast(
                              checked
                                ? "Listed in the Freelancers directory"
                                : "Directory listing paused"
                            )
                          })
                        }}
                      />
                    ) : (
                      !isOpen && (
                        <Button
                          type="button"
                          variant="light"
                          size="sm"
                          onClick={() => setStep(idx)}
                        >
                          {isDone ? "Edit" : "Open"}
                        </Button>
                      )
                    )}
                  </div>

                  {isOpen && !isFreelancerToggle && (
                    <div className="lc-step-body">
                      {activeRole === "member" && idx === 0 && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault()
                            void runSave(async () => {
                              await api.profiles.updateMe({
                                headline: headline.trim(),
                                city,
                              })
                              toast("Headline saved")
                              markDone(0, 1)
                            })
                          }}
                        >
                          <div className="lc-step-row2">
                            <FormField id="m-hl" label="Headline">
                              <Input
                                id="m-hl"
                                value={headline}
                                onChange={(e) => setHeadline(e.target.value)}
                                placeholder="UI & product designer"
                              />
                            </FormField>
                            <LocationSelect
                              idPrefix="m-loc"
                              value={city}
                              onValueChange={setCity}
                            />
                          </div>
                          <div className="lc-step-actions">
                            <Button type="submit" disabled={saving}>
                              {saving ? "Saving…" : "Save and continue"}
                            </Button>
                            <Button
                              type="button"
                              variant="light"
                              onClick={() => setStep(1)}
                            >
                              Skip for now
                            </Button>
                          </div>
                        </form>
                      )}

                      {activeRole === "member" && idx === 1 && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault()
                            void runSave(async () => {
                              await api.profiles.updateMe({
                                about: bio.trim(),
                                skills: skills
                                  .split(",")
                                  .map((s) => s.trim())
                                  .filter(Boolean),
                              })
                              toast("Skills and bio saved")
                              markDone(1, 2)
                            })
                          }}
                        >
                          <FormField id="m-sk" label="Skills (comma separated)">
                            <Input
                              id="m-sk"
                              value={skills}
                              onChange={(e) => setSkills(e.target.value)}
                              placeholder="Figma, UX research, Prototyping"
                            />
                          </FormField>
                          <FormField id="m-bio" label="Short bio">
                            <Textarea
                              id="m-bio"
                              rows={3}
                              value={bio}
                              onChange={(e) => setBio(e.target.value)}
                              placeholder="What work you are looking for."
                            />
                          </FormField>
                          <div className="lc-step-actions">
                            <Button type="submit" disabled={saving}>
                              {saving ? "Saving…" : "Save and continue"}
                            </Button>
                            <Button
                              type="button"
                              variant="light"
                              onClick={() => setStep(2)}
                            >
                              Skip for now
                            </Button>
                          </div>
                        </form>
                      )}

                      {activeRole === "member" && idx === 2 && (
                        <div className="lc-step-actions">
                          <Link
                            href="/explore"
                            className={buttonVariants({ variant: "default" })}
                            onClick={() => markDone(2)}
                          >
                            Explore opportunities
                          </Link>
                          <Link
                            href={dashboardHref}
                            className={buttonVariants({ variant: "light" })}
                          >
                            Go to Member home
                          </Link>
                        </div>
                      )}

                      {activeRole === "freelancer" && idx === 0 && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault()
                            void runSave(async () => {
                              await api.profiles.updateMe({
                                headline: headline.trim(),
                                category,
                                availability,
                                city,
                              })
                              toast("Headline saved")
                              markDone(0, 1)
                            })
                          }}
                        >
                          <FormField id="f-hl" label="Headline">
                            <Input
                              id="f-hl"
                              value={headline}
                              onChange={(e) => setHeadline(e.target.value)}
                              placeholder="Product designer who builds in React"
                            />
                          </FormField>
                          <div className="lc-step-row3">
                            <FormField id="f-cat" label="Category">
                              <Select
                                id="f-cat"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                              >
                                {CATEGORIES.map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                              </Select>
                            </FormField>
                            <FormField id="f-av" label="Availability">
                              <Select
                                id="f-av"
                                value={availability}
                                onChange={(e) => setAvailability(e.target.value)}
                              >
                                {AVAILABILITY.map((a) => (
                                  <option key={a} value={a}>
                                    {a}
                                  </option>
                                ))}
                              </Select>
                            </FormField>
                            <LocationSelect
                              idPrefix="f-loc"
                              value={city}
                              onValueChange={setCity}
                            />
                          </div>
                          <div className="lc-step-actions">
                            <Button type="submit" disabled={saving}>
                              {saving ? "Saving…" : "Save headline"}
                            </Button>
                            <Button
                              type="button"
                              variant="light"
                              onClick={() => setStep(1)}
                            >
                              Skip for now
                            </Button>
                          </div>
                        </form>
                      )}

                      {activeRole === "freelancer" && idx === 1 && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault()
                            if (!svcTitle.trim()) {
                              setError("Enter a service title.")
                              return
                            }
                            void runSave(async () => {
                              await api.profiles.updateMe({
                                services: [
                                  {
                                    title: svcTitle.trim(),
                                    price: svcPrice.trim(),
                                    time: svcTime.trim(),
                                  },
                                ],
                              })
                              toast("Service saved")
                              markDone(1, 2)
                            })
                          }}
                        >
                          <div className="lc-step-row3">
                            <FormField id="s-t" label="Service">
                              <Input
                                id="s-t"
                                value={svcTitle}
                                onChange={(e) => setSvcTitle(e.target.value)}
                                placeholder="Design system audit"
                              />
                            </FormField>
                            <FormField id="s-p" label="Price">
                              <Input
                                id="s-p"
                                value={svcPrice}
                                onChange={(e) => setSvcPrice(e.target.value)}
                                placeholder="₹45,000 fixed"
                              />
                            </FormField>
                            <FormField id="s-tm" label="Delivery time">
                              <Input
                                id="s-tm"
                                value={svcTime}
                                onChange={(e) => setSvcTime(e.target.value)}
                                placeholder="1 week"
                              />
                            </FormField>
                          </div>
                          <div className="lc-step-actions">
                            <Button type="submit" disabled={saving}>
                              {saving ? "Saving…" : "Save service"}
                            </Button>
                            <Button
                              type="button"
                              variant="light"
                              onClick={() => setStep(2)}
                            >
                              Skip for now
                            </Button>
                          </div>
                        </form>
                      )}

                      {(activeRole === "company" || activeRole === "organizer") &&
                        idx === 0 && (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault()
                              const kind = activeRole
                              void runSave(async () => {
                                const payload = {
                                  kind,
                                  name: orgName.trim(),
                                  city: orgCity.trim(),
                                  website: orgWebsite.trim(),
                                  about: orgAbout.trim(),
                                  category: orgCategory,
                                }
                                if (orgExists) {
                                  await api.orgs.update(payload)
                                } else {
                                  await api.orgs.create(payload)
                                  setOrgExists(true)
                                }
                                toast("Page saved")
                                markDone(0, 1)
                              })
                            }}
                          >
                            <div className="lc-step-row2">
                              <FormField
                                id="o-name"
                                label={
                                  activeRole === "company"
                                    ? "Company name"
                                    : "Organizer name"
                                }
                              >
                                <Input
                                  id="o-name"
                                  required
                                  value={orgName}
                                  onChange={(e) => setOrgName(e.target.value)}
                                  placeholder={
                                    activeRole === "company"
                                      ? "Studio or company name"
                                      : "Meetup or group name"
                                  }
                                />
                              </FormField>
                              <LocationSelect
                                idPrefix="o-loc"
                                value={orgCity}
                                onValueChange={setOrgCity}
                              />
                            </div>
                            <div className="lc-step-row2">
                              <FormField id="o-web" label="Website">
                                <Input
                                  id="o-web"
                                  type="url"
                                  value={orgWebsite}
                                  onChange={(e) => setOrgWebsite(e.target.value)}
                                  placeholder="https://example.com"
                                />
                              </FormField>
                              <FormField id="o-cat" label="Category">
                                <Select
                                  id="o-cat"
                                  value={orgCategory}
                                  onChange={(e) => setOrgCategory(e.target.value)}
                                >
                                  {(activeRole === "company"
                                    ? CATEGORIES
                                    : EVENT_CATEGORIES
                                  ).map((c) => (
                                    <option key={c} value={c}>
                                      {c}
                                    </option>
                                  ))}
                                </Select>
                              </FormField>
                            </div>
                            <FormField id="o-ab" label="About">
                              <Textarea
                                id="o-ab"
                                rows={3}
                                value={orgAbout}
                                onChange={(e) => setOrgAbout(e.target.value)}
                                placeholder="What your team builds or hosts."
                              />
                            </FormField>
                            <div className="lc-step-actions">
                              <Button type="submit" disabled={saving}>
                                {saving ? "Saving…" : "Save page"}
                              </Button>
                              <Button
                                type="button"
                                variant="light"
                                onClick={() => setStep(1)}
                              >
                                Skip for now
                              </Button>
                            </div>
                          </form>
                        )}

                      {activeRole === "company" && idx === 1 && (
                        <div className="lc-step-actions">
                          <Button
                            type="button"
                            disabled={saving || !orgExists}
                            onClick={() =>
                              void runSave(async () => {
                                await api.orgs.requestVerification("company")
                                toast("Submitted for verification")
                                markDone(1, 2)
                              })
                            }
                          >
                            Request verified review
                          </Button>
                          <Button
                            type="button"
                            variant="light"
                            onClick={() => setStep(2)}
                          >
                            Skip for now
                          </Button>
                        </div>
                      )}

                      {activeRole === "company" && idx === 2 && (
                        <div className="lc-step-actions">
                          <Link
                            href="/dashboard/company/post"
                            className={buttonVariants({ variant: "default" })}
                            onClick={() => markDone(2)}
                          >
                            Post first opportunity
                          </Link>
                          <Link
                            href={dashboardHref}
                            className={buttonVariants({ variant: "light" })}
                          >
                            Go to Company home
                          </Link>
                        </div>
                      )}

                      {activeRole === "organizer" && idx === 1 && (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault()
                            void runSave(async () => {
                              const created = await api.events.create({
                                title: evTitle.trim(),
                                about: evAbout.trim(),
                                startsAt: new Date(evStartsAt),
                                capacity: Math.max(1, Number(evCapacity) || 50),
                                mode: evMode,
                                category: evCategory,
                                city: orgCity.trim(),
                                venue: "",
                                staffRoles: [],
                                schedule: [],
                              })
                              setEventId(created.id)
                              toast("Draft event created")
                              markDone(1, 2)
                            })
                          }}
                        >
                          <FormField id="ev-t" label="Event title">
                            <Input
                              id="ev-t"
                              required
                              value={evTitle}
                              onChange={(e) => setEvTitle(e.target.value)}
                              placeholder="Community Meetup #1"
                            />
                          </FormField>
                          <div className="lc-step-row3">
                            <FormField id="ev-s" label="Starts">
                              <Input
                                id="ev-s"
                                type="datetime-local"
                                value={evStartsAt}
                                onChange={(e) => setEvStartsAt(e.target.value)}
                              />
                            </FormField>
                            <FormField id="ev-m" label="Format">
                              <Select
                                id="ev-m"
                                value={evMode}
                                onChange={(e) =>
                                  setEvMode(
                                    EVENT_MODES.includes(e.target.value as EventMode)
                                      ? (e.target.value as EventMode)
                                      : "on-site"
                                  )
                                }
                              >
                                {EVENT_MODES.map((m) => (
                                  <option key={m} value={m}>
                                    {m}
                                  </option>
                                ))}
                              </Select>
                            </FormField>
                            <FormField id="ev-c" label="Seats">
                              <Input
                                id="ev-c"
                                type="number"
                                min={1}
                                value={evCapacity}
                                onChange={(e) => setEvCapacity(e.target.value)}
                              />
                            </FormField>
                          </div>
                          <div className="lc-step-row2">
                            <FormField id="ev-cat" label="Category">
                              <Select
                                id="ev-cat"
                                value={evCategory}
                                onChange={(e) => setEvCategory(e.target.value)}
                              >
                                {EVENT_CATEGORIES.map((c) => (
                                  <option key={c} value={c}>
                                    {c}
                                  </option>
                                ))}
                              </Select>
                            </FormField>
                          </div>
                          <FormField id="ev-a" label="About the event">
                            <Textarea
                              id="ev-a"
                              rows={3}
                              required
                              value={evAbout}
                              onChange={(e) => setEvAbout(e.target.value)}
                              placeholder="What attendees can expect."
                            />
                          </FormField>
                          <div className="lc-step-actions">
                            <Button type="submit" disabled={saving || !orgExists}>
                              {saving ? "Saving…" : "Save draft event"}
                            </Button>
                            <Button
                              type="button"
                              variant="light"
                              onClick={() => setStep(2)}
                            >
                              Skip for now
                            </Button>
                          </div>
                        </form>
                      )}

                      {activeRole === "organizer" && idx === 2 && (
                        <div className="lc-step-actions">
                          {eventId ? (
                            <Button
                              type="button"
                              disabled={saving}
                              onClick={() =>
                                void runSave(async () => {
                                  await api.events.publish(eventId)
                                  toast("Event published")
                                  markDone(2)
                                  router.push(dashboardHref)
                                })
                              }
                            >
                              Publish event
                            </Button>
                          ) : (
                            <Link
                              href="/dashboard/organizer/manage"
                              className={buttonVariants({ variant: "default" })}
                            >
                              Go to Manage events
                            </Link>
                          )}
                          <Link
                            href={dashboardHref}
                            className={buttonVariants({ variant: "light" })}
                          >
                            Finish in dashboard
                          </Link>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </section>

          <aside className="lc-onb-aside">
            <div className="lc-onb-card">
              <div className="lc-auth-row">
                <h3>Your progress</h3>
                <b>{doneCount} of 3 done</b>
              </div>
              <div className="lc-seg-progress" aria-hidden="true">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className={`lc-seg-bar${done[i] ? " done" : ""}`}
                  />
                ))}
              </div>
            </div>

            <div className="lc-onb-card">
              <h3>Your Home as {roleLabel(activeRole)}</h3>
              <div className="lc-home-items">
                {meta.tools.map((t) => (
                  <Link key={t.href} href={t.href} className="lc-home-item">
                    <RoleIcon role={activeRole} size="sm" />
                    <span>{t.label}</span>
                  </Link>
                ))}
              </div>

              <span className="lc-eyebrow">Shared in every role</span>
              <div className="lc-shared-chips">
                {SHARED_PILLS.map((pill) => (
                  <span key={pill.label} className="lc-shared-pill">
                    <Icon name={pill.icon} size={13} />
                    {pill.label}
                  </span>
                ))}
              </div>

              <div className="lc-not-shown">{meta.hiddenNote}</div>
            </div>
          </aside>
        </div>

        <footer className="lc-onb-foot">
          <span>
            Skipped steps wait on your Home. Nothing here blocks you from using
            LinkCraft.
          </span>
          <Link
            href={dashboardHref}
            className={buttonVariants({ size: "lg" })}
          >
            Go to my dashboard →
          </Link>
        </footer>
      </main>
    </div>
  )
}
