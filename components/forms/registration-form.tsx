"use client"

import * as React from "react"
import Link from "next/link"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"

import { api } from "@/lib/api/domain"
import { errorMessage } from "@/lib/api/client"
import {
  registrationSchema,
  type RegistrationData,
} from "@/lib/validations/forms"
import { Button, buttonVariants } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Icons } from "@/components/icons"

interface RegistrationFormProps {
  eventId: string
  organizer: string
  action: string
}

export function RegistrationForm({
  eventId,
  organizer,
  action,
}: RegistrationFormProps) {
  const [done, setDone] = React.useState<{
    email: string
    waitlist: boolean
  } | null>(null)
  const [serverError, setServerError] = React.useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationData>({
    resolver: zodResolver(registrationSchema),
    defaultValues: { consent: false },
  })

  if (done) {
    return (
      <div className="pb-state" role="status">
        <p className="pb-line">
          <Icons.check size={18} />
          <span>
            <b>{done.waitlist ? "You are on the waitlist." : "You are registered."}</b>{" "}
            We sent a confirmation to {done.email}.
          </span>
        </p>
        <Link className={buttonVariants({ variant: "light" })} href="/events">
          Back to events
        </Link>
      </div>
    )
  }

  return (
    <form
      onSubmit={handleSubmit(async (d) => {
        setServerError(null)
        try {
          const result = await api.events.register(eventId, {
            name: d.name,
            email: d.email,
          })
          setDone({ email: d.email, waitlist: result.status === "waitlist" })
        } catch (error) {
          setServerError(errorMessage(error))
        }
      })}
      className="pb-form"
      noValidate
    >
      <FormField id="rn" label="Full name" error={errors.name?.message}>
        <Input id="rn" autoComplete="name" {...register("name")} />
      </FormField>
      <FormField id="re" label="Email" error={errors.email?.message}>
        <Input
          id="re"
          type="email"
          autoComplete="email"
          {...register("email")}
        />
      </FormField>
      <label className={"chk" + (errors.consent ? " bad" : "")}>
        <input type="checkbox" {...register("consent")} />I agree to share these
        details with {organizer} for this event.
      </label>
      {errors.consent && (
        <span className="err pb-err" role="alert">
          {errors.consent.message}
        </span>
      )}
      {serverError && (
        <span className="err pb-err" role="alert">
          {serverError}
        </span>
      )}
      <Button type="submit" size="lg" block disabled={isSubmitting}>
        {isSubmitting ? "Sending…" : action}
      </Button>
    </form>
  )
}
