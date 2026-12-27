/**
 * /contact page: help and contact form plus a side card with safety and reporting notes.
 *
 * Server component: the text is static. ContactForm is the only client part
 * (it validates input and shows a thank-you state).
 * Flow: ContactForm → validation (contactSchema) → local "sent" state. No API call is made yet.
 */

import type { Metadata } from "next"

import { buildMetadata } from "@/lib/seo"
import { ContactForm } from "@/components/forms/contact-form"
import { Hero } from "@/components/hero"

export const metadata: Metadata = buildMetadata({
  title: "Contact",
  description:
    "Contact LinkCraft for help with your account, to report a profile or listing, or to ask about running events and hiring.",
  path: "/contact",
})

// [heading, text] pairs for the right-hand side card. Kept as data so adding a note is one line.
const ASIDE = [
  [
    "Report something",
    "See a profile or listing that breaks the rules? Use Report on that page, or pick the report topic on this form.",
  ],
  ["Response time", "We will publish a target response time at launch."],
  ["Safety", "If you are in danger, contact local emergency services first."],
]

/** Renders the contact hero, the form card and the side notes card. */
export default function ContactPage() {
  return (
    <>
      <Hero
        title="Help and contact"
        description="Questions, feedback or something to report. Tell us what happened."
      />
      <main id="main" className="pt">
        <div className="w" style={{ maxWidth: 1000 }}>
          {/* Two-column grid: form on the left, notes on the right (stacks on small screens). */}
          <div className="contactg">
            <div className="fcard">
              <ContactForm />
            </div>
            <div className="fcard side">
              {ASIDE.map(([t, d]) => (
                <div key={t}>
                  <h3>{t}</h3>
                  <p>{d}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
