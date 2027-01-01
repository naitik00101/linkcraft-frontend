"use client"

import * as React from "react"
import { useRouter, useSearchParams } from "next/navigation"
import {
  landingRole,
  onboardingGaps,
  pendingOnboarding,
  ONBOARDING_STEPS,
  type MyProfileView,
  type OnboardingStepId,
  type OrgView,
  type SignupRole,
} from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { errorMessage } from "@/lib/api/client"
import { firstName } from "@/lib/utils"
import { withNext } from "@/lib/auth/session"
import { useAuth } from "@/components/auth/auth-provider"
import { Button } from "@/components/ui/button"
import { ListError } from "@/components/listings/list-state"
import { Icon, Icons, type IconName } from "@/components/icons"
import { RoleIcon, roleLabel, Steps } from "@/components/kit"
import { Logo } from "@/components/site-header"
import { MemberAboutStep, MemberPreferencesStep, MemberSkillsStep } from "@/components/onboarding/member-steps"
import {
  FreelancerCraftStep,
  FreelancerPortfolioStep,
  FreelancerServicesStep,
  FreelancerSkillsStep,
} from "@/components/onboarding/freelancer-steps"
import { OrganizerEventStep, OrgDetailsStep, OrgPageStep } from "@/components/onboarding/org-steps"
import { ReviewStep, type FinishTarget } from "@/components/onboarding/review-step"
import type { StepProps } from "@/components/onboarding/types"

interface StepMeta {
  title: string
  summary: string
  optional?: boolean
}

const STEP_META: Record<SignupRole, Partial<Record<OnboardingStepId, StepMeta>>> = {
  member: {
    about: { title: "About you", summary: "Where you live and how teams can reach you." },
    preferences: { title: "Job preferences", summary: "Roles, experience, work type and when you can start." },
    skills: { title: "Skills and experience", summary: "Skills, a short bio and your latest work." },
    review: { title: "Review and finish", summary: "Check everything and open your Member home." },
  },
  freelancer: {
    craft: { title: "Your craft", summary: "Headline, category, experience and location." },
    skills: { title: "Skills and rate", summary: "What you are great at and what you charge." },
    services: { title: "Services", summary: "Up to three packages clients can buy." },
    portfolio: { title: "Portfolio and links", summary: "A project and links that show your work.", optional: true },
    review: { title: "Review and go live", summary: "Choose if companies can find you, then finish." },
  },
  company: {
    page: { title: "Company page", summary: "Name, industry, location and what you do." },
    details: { title: "Company details", summary: "Team size, founding year and verification." },
    review: { title: "Review and finish", summary: "Check everything and start hiring." },
  },
  organizer: {
    page: { title: "Organizer page", summary: "Name, the events you run and where." },
    details: { title: "Team details", summary: "Team size, founding year and verification." },
    event: { title: "First event draft", summary: "Draft an event with its first paid crew role.", optional: true },
    review: { title: "Review and finish", summary: "Check everything and manage your events." },
  },
}

const FINISH_TARGETS: Record<SignupRole, FinishTarget[]> = {
  member: [
    { label: "Finish and see matched jobs", href: "/dashboard/member/jobs" },
    { label: "Finish and go to my Home", href: "/dashboard/member" },
  ],
  freelancer: [
    { label: "Finish and find projects", href: "/dashboard/freelancer/projects" },
    { label: "Finish and go to my Home", href: "/dashboard/freelancer" },
  ],
  company: [
    { label: "Finish and post my first job", href: "/dashboard/company/post" },
    { label: "Finish and go to my Home", href: "/dashboard/company" },
  ],
  organizer: [
    { label: "Finish and manage events", href: "/dashboard/organizer/manage" },
    { label: "Finish and go to my Home", href: "/dashboard/organizer" },
  ],
}

const ROLE_TOOLS: Record<SignupRole, { tools: { icon: IconName; label: string }[]; why: string }> = {
  member: {
    tools: [
      { icon: "briefcase", label: "Jobs matched to your roles" },
      { icon: "file", label: "Applications you can track" },
      { icon: "ticket", label: "Paid work at events" },
    ],
    why: "Teams see your roles, skills and city when you apply, so complete answers get more replies.",
  },
  freelancer: {
    tools: [
      { icon: "idcard", label: "Profile and portfolio" },
      { icon: "layers", label: "Services clients can buy" },
      { icon: "send", label: "Proposals to projects" },
    ],
    why: "Companies pick freelancers by headline, skills, rate and services. These power Find talent.",
  },
  company: {
    tools: [
      { icon: "building", label: "Company page" },
      { icon: "briefcase", label: "Jobs and projects you post" },
      { icon: "users", label: "Applicants and Find talent" },
    ],
    why: "Candidates check who is hiring. A complete page with size and location gets more applicants.",
  },
  organizer: {
    tools: [
      { icon: "building", label: "Organizer page" },
      { icon: "calendar", label: "Events with paid crew roles" },
      { icon: "userplus", label: "Crew applicants" },
    ],
    why: "Workers apply to events they trust. Your page tells them who runs the event and where.",
  },
}

const SHARED_PILLS: { icon: IconName; label: string }[] = [
  { icon: "search", label: "Explore" },
  { icon: "msg", label: "Messages" },
  { icon: "bookmark", label: "Saved" },
  { icon: "flag", label: "Report" },
]

type StepComponent = (props: StepProps) => React.ReactNode

const STEP_COMPONENTS: Record<SignupRole, Partial<Record<OnboardingStepId, StepComponent>>> = {
  member: { about: MemberAboutStep, preferences: MemberPreferencesStep, skills: MemberSkillsStep },
  freelancer: {
    craft: FreelancerCraftStep,
    skills: FreelancerSkillsStep,
    services: FreelancerServicesStep,
    portfolio: FreelancerPortfolioStep,
  },
  company: {
    page: (p) => <OrgPageStep {...p} kind="company" />,
    details: (p) => <OrgDetailsStep {...p} kind="company" />,
  },
  organizer: {
    page: (p) => <OrgPageStep {...p} kind="organizer" />,
    details: (p) => <OrgDetailsStep {...p} kind="organizer" />,
    event: OrganizerEventStep,
  },
}

const usesProfile = (role: SignupRole) => role === "member" || role === "freelancer"

export function OnboardingWizard() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { user, status, refreshUser, signOut } = useAuth()

  const pending = React.useMemo(() => (user ? pendingOnboarding(user) : []), [user])
  const asked = searchParams.get("role")
  const role = pending.find((r) => r === asked) ?? pending[0]

  const [profile, setProfile] = React.useState<MyProfileView | null>(null)
  const [org, setOrg] = React.useState<OrgView | null>(null)
  const [loaded, setLoaded] = React.useState<SignupRole | null>(null)
  const [loadError, setLoadError] = React.useState<string | null>(null)
  const [step, setStep] = React.useState(0)
  const [visited, setVisited] = React.useState<Set<OnboardingStepId>>(new Set())
  const finishing = React.useRef(false)

  React.useEffect(() => {
    if (status === "unauthenticated") router.replace(withNext("/login", "/onboarding"))
    if (status === "authenticated" && user && !role && !finishing.current) router.replace(`/dashboard/${landingRole(user)}`)
  }, [status, user, role, router])

  const load = React.useCallback(() => {
    if (!role) return
    setLoadError(null)
    const ids = ONBOARDING_STEPS[role] as readonly OnboardingStepId[]
    const openFirstGap = (missing: ReturnType<typeof onboardingGaps>) => {
      const first = ids.findIndex((id) => missing.some((g) => g.step === id))
      setStep(first === -1 ? ids.length - 1 : first)
    }
    const work = usesProfile(role)
      ? api.profiles.mine().then((p) => {
          setProfile(p)
          openFirstGap(onboardingGaps(role, p, null))
        })
      : api.orgs.mine(role === "company" ? "company" : "organizer").then((o) => {
          setOrg(o)
          openFirstGap(onboardingGaps(role, null, o))
        })
    work.then(() => setLoaded(role)).catch((err) => setLoadError(errorMessage(err)))
  }, [role])

  React.useEffect(() => {
    setStep(0)
    setVisited(new Set())
    setLoaded(null)
    load()
  }, [load])

  if (status !== "authenticated" || !user || !role) {
    return (
      <div className="lc-onb-shell" aria-busy="true">
        <p className="mut">Loading…</p>
      </div>
    )
  }

  const steps = ONBOARDING_STEPS[role] as readonly OnboardingStepId[]
  const meta = STEP_META[role]
  const gaps = onboardingGaps(role, usesProfile(role) ? profile : null, usesProfile(role) ? null : org)
  const title = (id: OnboardingStepId) => meta[id]?.title ?? id
  const isDone = (id: OnboardingStepId) =>
    id === "review" ? false : meta[id]?.optional ? visited.has(id) : !gaps.some((g) => g.step === id)
  const requiredLeft = steps.filter((id) => id !== "review" && !meta[id]?.optional && gaps.some((g) => g.step === id)).length
  const doneCount = steps.filter(isDone).length

  const open = (index: number) => setStep(Math.max(0, Math.min(index, steps.length - 1)))
  const goNext = (from: number) => {
    setVisited((v) => new Set(v).add(steps[from]))
    open(from + 1)
  }

  const finish = async (href: string) => {
    await api.profiles.completeOnboarding(role)
    finishing.current = true
    const fresh = await refreshUser()
    const nextRole = fresh ? pendingOnboarding(fresh)[0] : undefined
    if (nextRole) finishing.current = false
    router.replace(nextRole ? `/onboarding?role=${nextRole}` : href)
  }

  const tools = ROLE_TOOLS[role]
  const ready = loaded === role

  return (
    <div className="lc-onb-shell">
      <header className="lc-setup-top">
        <div className="lc-setup-top-left">
          <Logo />
          <Steps steps={["Account", "Verify email", `Set up ${roleLabel(role)}`]} current={2} />
        </div>
        <button type="button" className="lnk lc-auth-link" onClick={() => void signOut().then(() => router.replace("/login"))}>
          Sign out
        </button>
      </header>

      <main id="main" className="lc-onb-main">
        <div className="lc-onb-head">
          <span className="lc-eyebrow">
            {pending.length > 1 ? `Role ${pending.indexOf(role) + 1} of ${pending.length} to set up` : "One last thing"}
          </span>
          <h1>
            Welcome, {firstName(user)}. Let&apos;s set up {roleLabel(role)}.
          </h1>
          <p>
            Fill the required steps to open your dashboard. Optional steps can wait. Everything here can be changed later in
            Settings.
          </p>
          {pending.length > 1 && (
            <div className="ob-roles" role="tablist" aria-label="Roles to set up">
              {pending.map((r) => (
                <button
                  key={r}
                  type="button"
                  role="tab"
                  aria-selected={r === role}
                  className={`ob-role${r === role ? " on" : ""}`}
                  onClick={() => router.replace(`/onboarding?role=${r}`)}
                >
                  <RoleIcon role={r} size="sm" />
                  {roleLabel(r)}
                </button>
              ))}
            </div>
          )}
        </div>

        {loadError && <ListError message={loadError} onRetry={load} />}

        <div className="lc-onb-grid">
          <section className="lc-onb-steps" aria-label={`${roleLabel(role)} setup steps`}>
            {steps.map((id, idx) => {
              const item = meta[id]
              const isOpen = step === idx
              const done = isDone(id)
              const Body = STEP_COMPONENTS[role][id]
              return (
                <div key={`${role}-${id}`} className={`lc-step-card${isOpen ? " on" : ""}`}>
                  <div className="lc-step-top">
                    <span className={`lc-step-badge${done ? " done" : isOpen ? " on" : ""}`}>
                      {done ? <Icons.check size={15} /> : idx + 1}
                    </span>
                    <div className="lc-step-title-wrap">
                      <div className="lc-step-title-row">
                        <h2>{item?.title}</h2>
                        {done && <span className="k-chip-done chip gr">Done</span>}
                        {item?.optional && !done && <span className="chip">Optional</span>}
                      </div>
                      <p className="lc-step-summary">{item?.summary}</p>
                    </div>
                    {!isOpen && (
                      <Button type="button" variant="light" size="sm" onClick={() => open(idx)}>
                        {done ? "Edit" : "Open"}
                      </Button>
                    )}
                  </div>
                  {isOpen && (
                    <div className="lc-step-body">
                      {!ready ? (
                        <p className="mut" aria-busy="true">
                          Loading…
                        </p>
                      ) : id === "review" ? (
                        <ReviewStep
                          role={role}
                          gaps={gaps}
                          stepTitle={title}
                          openStep={(s) => open(steps.indexOf(s))}
                          targets={FINISH_TARGETS[role]}
                          onFinish={finish}
                          profile={profile}
                          org={org}
                          onProfile={setProfile}
                          onOrg={setOrg}
                          next={() => undefined}
                        />
                      ) : (
                        Body && (
                          <Body
                            key={`${role}-${id}`}
                            profile={profile}
                            org={org}
                            onProfile={setProfile}
                            onOrg={setOrg}
                            next={() => goNext(idx)}
                          />
                        )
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
                <b>
                  {doneCount} of {steps.length - 1} done
                </b>
              </div>
              <div className="lc-seg-progress" aria-hidden="true">
                {steps
                  .filter((id) => id !== "review")
                  .map((id) => (
                    <span key={id} className={`lc-seg-bar${isDone(id) ? " done" : ""}`} />
                  ))}
              </div>
              <p className="mut ob-left">
                {requiredLeft ? `${requiredLeft} required step${requiredLeft === 1 ? "" : "s"} left` : "All required steps are filled in"}
              </p>
            </div>

            <div className="lc-onb-card">
              <h3>What you get as {roleLabel(role)}</h3>
              <div className="lc-home-items">
                {tools.tools.map((t) => (
                  <span key={t.label} className="lc-home-item">
                    <Icon name={t.icon} size={16} />
                    <span>{t.label}</span>
                  </span>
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
              <div className="lc-not-shown">{tools.why}</div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
