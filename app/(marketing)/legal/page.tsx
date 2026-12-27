/**
 * /legal page: privacy policy, terms of service and trust and safety rules.
 *
 * Server component with only static text, so it needs no data and no client code.
 * The section ids (#privacy, #terms, #safety) are link targets used by the footer
 * (config/marketing.ts) and the signup form, so do not rename them.
 * The copy is placeholder text and must be reviewed by a lawyer before launch.
 */

import type { Metadata } from "next"

import { buildMetadata } from "@/lib/seo"
import { Hero } from "@/components/hero"

export const metadata: Metadata = buildMetadata({
  title: "Legal and safety",
  description:
    "Privacy policy, terms of service and trust and safety rules for LinkCraft (placeholder text for review).",
  path: "/legal",
})

/** Renders the legal hero and the three policy sections. */
export default function LegalPage() {
  return (
    <>
      <Hero
        title="Legal and safety"
        description="Privacy, terms and how we keep the community safe."
      />
      <main id="main" className="pt">
        <div className="w">
          <div className="prose">
            {/* Visible warning so nobody mistakes the draft text for final policy. */}
            <div className="draft">
              Placeholder text for design review. Have these reviewed by a
              lawyer before launch.
            </div>
            {/* Privacy: what data we keep and the user's control over it. */}
            <h2 id="privacy">Privacy Policy</h2>
            <p>
              We collect only what is needed to run your account and your
              listings. You can export or delete your account data. Sensitive
              files are stored privately. We ask for consent where it is
              required and keep data only as long as needed.
            </p>
            {/* Terms: what users may and may not post. */}
            <h2 id="terms">Terms of Service</h2>
            <p>
              You are responsible for what you post. Do not post false
              information, spam or illegal content. We may remove content and
              restrict accounts that break these rules. Agreements between
              members are between those members.
            </p>
            {/* Safety: trust states, verification, ratings and reporting. */}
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
            {/* Data sources: attribution required by the ODbL licence of the location data. */}
            <h2 id="data-sources">Data sources</h2>
            <p>
              Country, state and city names come from the{" "}
              <a href="https://github.com/dr5hn/countries-states-cities-database">
                Countries States Cities Database
              </a>
              , made available under the{" "}
              <a href="https://opendatacommons.org/licenses/odbl/1-0/">
                Open Database License (ODbL) v1.0
              </a>
              .
            </p>
          </div>
        </div>
      </main>
    </>
  )
}
