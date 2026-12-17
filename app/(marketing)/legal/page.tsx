import type { Metadata } from "next"

import { Hero } from "@/components/hero"

export const metadata: Metadata = {
  title: "Legal and safety",
  description:
    "Privacy policy, terms of service and trust and safety rules for LinkCraft (placeholder text for review).",
}

export default function LegalPage() {
  return (
    <>
      <Hero
        title="Legal and safety"
        description="Privacy, terms and how we keep the community safe."
      />
      <main className="pt">
        <div className="w">
          <div className="prose">
            <div className="draft">
              Placeholder text for design review. Have these reviewed by a
              lawyer before launch.
            </div>
            <h2 id="privacy">Privacy Policy</h2>
            <p>
              We collect only what is needed to run your account and your
              listings. You can export or delete your account data. Sensitive
              files are stored privately. We ask for consent where it is
              required and keep data only as long as needed.
            </p>
            <h2 id="terms">Terms of Service</h2>
            <p>
              You are responsible for what you post. Do not post false
              information, spam or illegal content. We may remove content and
              restrict accounts that break these rules. Agreements between
              members are between those members.
            </p>
            <h2 id="safety">Trust and safety</h2>
            <ul>
              <li>
                Profiles show one of five states: Unverified, Pending review,
                Verified, Restricted or Suspended.
              </li>
              <li>A Verified badge appears only after review is complete.</li>
              <li>Ratings come only from completed, eligible engagements.</li>
              <li>
                Anyone can report or block a profile or listing. Reports go to a
                moderation queue.
              </li>
            </ul>
          </div>
        </div>
      </main>
    </>
  )
}
