/**
 * Schema for the public contact form with user-facing error messages.
 */

import * as z from "zod"

// Validates the public contact/support form before sending an inquiry.
export const contactSchema = z.object({
  name: z.string().min(1, "Enter your name."),
  email: z
    .string()
    .min(1, "Enter your email.")
    .email("Enter a valid email address."),
  topic: z.string(),
  message: z.string().min(10, "Write at least 10 characters."),
})

export type ContactData = z.infer<typeof contactSchema>
