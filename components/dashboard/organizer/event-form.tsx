"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import {
  EVENT_MODES,
  EventBodySchema,
  type EventBodyDto,
  type EventView,
} from "@linkcraft/contracts"
import { useFieldArray, useForm, type Path } from "react-hook-form"
import type { z } from "zod"

import { EVENT_CATEGORIES } from "@/config/taxonomy"
import { errorMessage } from "@/lib/api/client"
import { applyApiErrors } from "@/lib/forms/apply-api-errors"
import { api } from "@/lib/api/domain"
import { endOfDay, toDateTimeLocal } from "@/lib/dashboard-live/common"
import { placeOf } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"
import { Button } from "@/components/ui/button"
import { FormField } from "@/components/ui/form-field"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { LocationSelect } from "@/components/forms/location-select"

type EventInput = z.input<typeof EventBodySchema>

interface EventFormProps {
  event?: EventView
  onSaved: () => void
  onCancel?: () => void
}

const emptyToUndefined = (v: unknown) => (v === "" || v === null ? undefined : v)

const defaultsFor = (e?: EventView): EventInput =>
  e
    ? {
        title: e.title,
        about: e.about,
        ...placeOf(e),
        venue: e.venue,
        startsAt: toDateTimeLocal(e.startsAt),
        mode: e.mode,
        category: e.category,
        capacity: e.capacity,
        staffRoles: e.staffRoles.map((r) => ({
          role: r.role,
          slots: r.slots,
          pay: r.pay,
          deadline: r.deadline ? toDateTimeLocal(r.deadline).slice(0, 10) : undefined,
        })),
        schedule: e.schedule,
      }
    : {
        title: "",
        about: "",
        ...placeOf(),
        venue: "",
        startsAt: "",
        mode: "on-site",
        category: EVENT_CATEGORIES[0],
        capacity: 10,
        staffRoles: [{ role: "", slots: 1, pay: "", deadline: undefined }],
        schedule: [],
      }

/** The schema reads the "Apply by" day as midnight UTC; people can apply until that day ends where the organizer is. */
const withFullDays = (roles: EventBodyDto["staffRoles"]): EventBodyDto["staffRoles"] =>
  roles.map((r) => ({ ...r, deadline: r.deadline ? endOfDay(r.deadline.toISOString().slice(0, 10)) : r.deadline }))

export function EventForm({ event, onSaved, onCancel }: EventFormProps) {
  const [serverError, setServerError] = React.useState<string | null>(null)
  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EventInput, unknown, EventBodyDto>({
    resolver: zodResolver(EventBodySchema),
    defaultValues: defaultsFor(event),
  })
  const roles = useFieldArray({ control, name: "staffRoles" })
  const schedule = useFieldArray({ control, name: "schedule" })
  const rolesLocked = event !== undefined && event.status !== "draft"
  const categories = Array.from(new Set<string>([...EVENT_CATEGORIES, ...(event ? [event.category] : [])]))

  const submit = handleSubmit(async (values) => {
    const dto = { ...values, staffRoles: withFullDays(values.staffRoles) }
    setServerError(null)
    try {
      if (!event) {
        await api.events.create(dto)
        // The page is about to change; an emptied form means a second click cannot save a copy.
        reset(defaultsFor())
        toast("Draft saved. Publish it from Manage events.")
      } else {
        const { staffRoles, ...rest } = dto
        await api.events.update(event.id, rolesLocked ? rest : { ...rest, staffRoles })
        toast("Event updated.")
      }
      onSaved()
    } catch (error) {
      applyApiErrors(error, (path, message) => setError(path as Path<EventInput>, { message }))
      setServerError(errorMessage(error))
    }
  })

  return (
    <div className="dp">
      <div className="dph">
        <h3>{event ? `Edit ${event.title}` : "New event"}</h3>
      </div>
      <form className="dpb pad" onSubmit={submit} noValidate>
        {serverError && (
          <p className="form-err" role="alert">
            {serverError}
          </p>
        )}
        <div className="frm2">
          <FormField id="ev_title" label="Title" error={errors.title?.message} className="full">
            <Input id="ev_title" {...register("title")} />
          </FormField>
          <FormField id="ev_about" label="About" error={errors.about?.message} className="full">
            <Textarea id="ev_about" rows={4} {...register("about")} />
          </FormField>
          <FormField id="ev_starts" label="Starts" error={errors.startsAt?.message}>
            <Input id="ev_starts" type="datetime-local" {...register("startsAt")} />
          </FormField>
          <FormField id="ev_cap" label="People needed" error={errors.capacity?.message}>
            <Input id="ev_cap" type="number" min={1} {...register("capacity", { valueAsNumber: true })} />
          </FormField>
          <FormField id="ev_mode" label="Format" error={errors.mode?.message}>
            <Select id="ev_mode" {...register("mode")}>
              {EVENT_MODES.map((m) => (
                <option key={m} value={m}>
                  {m === "on-site" ? "On-site" : "Remote"}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField id="ev_cat" label="Category" error={errors.category?.message}>
            <Select id="ev_cat" {...register("category")}>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
          </FormField>
          <LocationSelect
            idPrefix="ev_loc"
            defaultValue={placeOf(event)}
            onValueChange={(place) => {
              setValue("country", place.country, { shouldDirty: true })
              setValue("state", place.state, { shouldDirty: true })
              setValue("city", place.city, { shouldDirty: true })
            }}
          />
          <FormField id="ev_venue" label="Venue" error={errors.venue?.message}>
            <Input id="ev_venue" {...register("venue")} />
          </FormField>
        </div>

        <fieldset className="ov-set">
          <legend>Schedule</legend>
          {schedule.fields.map((item, i) => (
            <div key={item.id} className="ov-row ov-row-2">
              <FormField id={`ev_sc_${i}_time`} label="Time" error={errors.schedule?.[i]?.time?.message}>
                <Input id={`ev_sc_${i}_time`} placeholder="6:00 PM" {...register(`schedule.${i}.time`)} />
              </FormField>
              <FormField id={`ev_sc_${i}_what`} label="What" error={errors.schedule?.[i]?.what?.message}>
                <Input id={`ev_sc_${i}_what`} {...register(`schedule.${i}.what`)} />
              </FormField>
              <Button variant="light" size="sm" className="ov-rm" onClick={() => schedule.remove(i)}>
                Remove
              </Button>
            </div>
          ))}
          <Button variant="light" size="sm" onClick={() => schedule.append({ time: "", what: "" })}>
            Add schedule item
          </Button>
        </fieldset>

        <fieldset className="ov-set">
          <legend>Paid roles</legend>
          {rolesLocked ? (
            <p className="mut">Paid roles are fixed once an event is published.</p>
          ) : (
            <>
              {roles.fields.map((item, i) => (
                <div key={item.id} className="ov-row">
                  <FormField id={`ev_sr_${i}_role`} label="Role" error={errors.staffRoles?.[i]?.role?.message}>
                    <Input id={`ev_sr_${i}_role`} {...register(`staffRoles.${i}.role`)} />
                  </FormField>
                  <FormField id={`ev_sr_${i}_slots`} label="Slots" error={errors.staffRoles?.[i]?.slots?.message}>
                    <Input
                      id={`ev_sr_${i}_slots`}
                      type="number"
                      min={1}
                      {...register(`staffRoles.${i}.slots`, { valueAsNumber: true })}
                    />
                  </FormField>
                  <FormField id={`ev_sr_${i}_pay`} label="Pay" error={errors.staffRoles?.[i]?.pay?.message}>
                    <Input id={`ev_sr_${i}_pay`} placeholder="₹1,500 per shift" {...register(`staffRoles.${i}.pay`)} />
                  </FormField>
                  <FormField
                    id={`ev_sr_${i}_dl`}
                    label="Apply by"
                    error={errors.staffRoles?.[i]?.deadline?.message}
                  >
                    <Input
                      id={`ev_sr_${i}_dl`}
                      type="date"
                      {...register(`staffRoles.${i}.deadline`, { setValueAs: emptyToUndefined })}
                    />
                  </FormField>
                  <Button variant="light" size="sm" className="ov-rm" onClick={() => roles.remove(i)}>
                    Remove
                  </Button>
                </div>
              ))}
              <Button
                variant="light"
                size="sm"
                onClick={() => roles.append({ role: "", slots: 1, pay: "", deadline: undefined })}
              >
                Add paid role
              </Button>
              {(errors.staffRoles?.root?.message ?? errors.staffRoles?.message) && (
                <p className="form-err" role="alert">
                  {errors.staffRoles?.root?.message ?? errors.staffRoles?.message}
                </p>
              )}
            </>
          )}
        </fieldset>

        <div className="ov-foot">
          {onCancel && (
            <Button variant="light" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving…" : event ? "Save changes" : "Save draft"}
          </Button>
        </div>
      </form>
    </div>
  )
}
