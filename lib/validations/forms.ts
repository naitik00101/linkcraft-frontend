/**
 * Schemas for public forms (contact, event registration) with user-facing error messages.
 */

import * as z from "zod"

export const contactSchema = z.object({
  name: z.string().min(1, "Enter your name."),
  email: z
    .string()
    .min(1, "Enter your email.")
    .email("Enter a valid email address."),
  topic: z.string(),
  message: z.string().min(10, "Write at least 10 characters."),
})

export const registrationSchema = z.object({
  name: z.string().min(1, "Enter your name."),
  email: z
    .string()
    .min(1, "Enter your email.")
    .email("Enter a valid email address."),
  phone: z.string().optional(),
  consent: z.boolean().refine((v) => v, "Please agree to continue."),
})

export type ContactData = z.infer<typeof contactSchema>
export type RegistrationData = z.infer<typeof registrationSchema>
