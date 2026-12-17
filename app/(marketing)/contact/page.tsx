import type { Metadata } from "next"

import { ContactForm } from "@/components/forms/contact-form"
import { Hero } from "@/components/hero"

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contact LinkCraft for help with your account, to report a profile or listing, or to ask about running events and hiring.",
}

const ASIDE = [
  [
    "Report something",
    "See a profile or listing that breaks the rules? Use Report on that page, or pick the report topic on this form.",
  ],
  ["Response time", "We will publish a target response time at launch."],
  ["Safety", "If you are in danger, contact local emergency services first."],
]

export default function ContactPage() {
  return (
    <>
      <Hero
        title="Help and contact"
        description="Questions, feedback or something to report. Tell us what happened."
      />
      <main className="pt">
        <div className="w" style={{ maxWidth: 1000 }}>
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
