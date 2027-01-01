"use client"

/**
 * Public contact/support form. The message is stored for the support team and emailed to them.
 */

import * as React from "react"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { CONTACT_TOPICS } from "@linkcraft/contracts"

import { api } from "@/lib/api/domain"
import { errorMessage } from "@/lib/api/client"
import { contactSchema, type ContactData } from "@/lib/validations/forms"
import { Button, buttonVariants } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Icons } from "@/components/icons"

/** Contact form. Validates, sends the message to support, then shows a confirmation. */
export function ContactForm() {
  const [sentTo, setSentTo] = React.useState<string | null>(null)
  const [serverError, setServerError] = React.useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ContactData>({
    resolver: zodResolver(contactSchema),
    defaultValues: { topic: CONTACT_TOPICS[0] },
  })

  if (sentTo) {
    return (
      <div className="done on">
        <Icons.check size={40} />
        <h3>Message sent</h3>
        <p>
          Our support team will reply to <b>{sentTo}</b>.
        </p>
        <Link className={buttonVariants({ size: "lg" })} href="/">
          Back to home
        </Link>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit(async (data) => {
        setServerError(null)
        try {
          await api.support.contact(data)
          setSentTo(data.email)
        } catch (error) {
          setServerError(errorMessage(error))
        }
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
            {CONTACT_TOPICS.map((t) => (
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
      {serverError && (
        <p className="err" role="alert" style={{ marginBottom: 10 }}>
          {serverError}
        </p>
      )}
      <Button type="submit" size="lg" disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : "Send message"}
      </Button>
    </form>
  )
}
