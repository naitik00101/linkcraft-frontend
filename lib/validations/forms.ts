/**
 * Schema for the public contact form with user-facing error messages.
 */

import { ContactBodySchema } from "@linkcraft/contracts"
import * as z from "zod"

// The contact form uses the API's own rules, so both sides always agree.
export const contactSchema = ContactBodySchema

export type ContactData = z.infer<typeof contactSchema>
