"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { VerificationBodySchema, type OrgKind } from "@linkcraft/contracts"
import { useForm } from "react-hook-form"

import { api } from "@/lib/api/domain"
import { errorMessage } from "@/lib/api/client"
import { applyApiErrors } from "@/lib/forms/apply-api-errors"
import { toast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Icons } from "@/components/icons"

interface VerifyButtonProps {
  kind: OrgKind
  label: string
  onDone: () => void
}

export function VerifyButton({ kind, label, onDone }: VerifyButtonProps) {
  const dialog = React.useRef<HTMLDialogElement>(null)
  const [serverError, setServerError] = React.useState<string | null>(null)
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(VerificationBodySchema),
    defaultValues: { legalName: "", registrationId: "", phone: "" },
  })

  const submit = handleSubmit(async (dto) => {
    setServerError(null)
    try {
      const result = await api.orgs.requestVerification(kind, dto)
      dialog.current?.close()
      toast(result.message)
      onDone()
    } catch (error) {
      applyApiErrors(error, (path, message) => setError(path as Parameters<typeof setError>[0], { message }))
      setServerError(errorMessage(error))
    }
  })

  return (
    <>
      <Button variant="light" size="sm" onClick={() => dialog.current?.showModal()}>
        <Icons.shield size={14} />
        {label}
      </Button>
      <dialog ref={dialog} aria-labelledby={`verify-${kind}`}>
        <form method="dialog">
          <button className="gx" aria-label="Close">
            <Icons.x size={18} />
          </button>
        </form>
        <h3 id={`verify-${kind}`}>Get the verified badge</h3>
        <form className="pb-form" onSubmit={submit} noValidate>
          <p className="mut">
            Our team checks these against public records. They are never shown on your page.
          </p>
          {serverError && (
            <p className="err" role="alert">
              {serverError}
            </p>
          )}
          <FormField id={`vf-name-${kind}`} label="Registered business name" error={errors.legalName?.message}>
            <Input id={`vf-name-${kind}`} autoComplete="organization" {...register("legalName")} />
          </FormField>
          <FormField
            id={`vf-reg-${kind}`}
            label="GSTIN, CIN or registration number"
            hint="Freelance or community organizers can use their PAN."
            error={errors.registrationId?.message}
          >
            <Input id={`vf-reg-${kind}`} autoCapitalize="characters" {...register("registrationId")} />
          </FormField>
          <FormField
            id={`vf-phone-${kind}`}
            label="Phone for the review call"
            error={errors.phone?.message}
          >
            <Input id={`vf-phone-${kind}`} type="tel" autoComplete="tel" inputMode="tel" {...register("phone")} />
          </FormField>
          <Button type="submit" size="lg" block loading={isSubmitting}>
            Send for review
          </Button>
        </form>
      </dialog>
    </>
  )
}
