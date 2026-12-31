/**
 * Schema for the public contact form with user-facing error messages.
 */

import * as z from "zod"
import { ContactBodySchema } from "@linkcraft/contracts"

// The contact form uses the API's own rules, so both sides always agree.
export const contactSchema = ContactBodySchema

export type ContactData = z.infer<typeof contactSchema>
