"use client"

/**
 * Public contact/support form (preview-only: validates fields locally without hitting a backend endpoint).
 */

import * as React from "react"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { contactSchema, type ContactData } from "@/lib/validations/forms"
import { Button, buttonVariants } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Icons } from "@/components/icons"

const TOPICS = [
  "I need help with my account",
  "I want to report a profile or listing",
  "I am an organizer or company",
  "Something else",
]

/** Contact form. Frontend preview: validates, then shows a confirmation. Nothing is sent. */
export function ContactForm() {
  const [sent, setSent] = React.useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContactData>({
    resolver: zodResolver(contactSchema),
    defaultValues: { topic: TOPICS[0] },
  })

  if (sent) {
    return (
      <div className="done on">
        <Icons.check size={40} />
        <h3>Message ready</h3>
        <p>
          In the live product this goes to our support team. In this preview
          nothing was sent.
        </p>
        <Link className={buttonVariants({ size: "lg" })} href="/">
          Back to home
        </Link>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit(() => {
        // console.debug("[contact-form] preview submit")
        setSent(true)
      })}
      noValidate
    >
      <div className="frm2">
        <FormField id="n" label="Your name" error={errors.name?.message}>
          <Input id="n" autoComplete="name" {...register("name")} />
        </FormField>
        <FormField id="em" label="Email" error={errors.email?.message}>
          <Input
            id="em"
            type="email"
            autoComplete="email"
            {...register("email")}
          />
        </FormField>
        <FormField id="tp" label="Topic" className="full">
          <Select id="tp" {...register("topic")}>
            {TOPICS.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </Select>
        </FormField>
        <FormField
          id="ms"
          label="Message"
          className="full"
          error={errors.message?.message}
        >
          <Textarea id="ms" {...register("message")} />
        </FormField>
      </div>
      <Button type="submit" size="lg">
        Send message
      </Button>
      <p
        className="hint"
        style={{ fontSize: 12, color: "#6b7893", marginTop: 10 }}
      >
        Preview only: this form does not send anything yet.
      </p>
    </form>
  )
}
