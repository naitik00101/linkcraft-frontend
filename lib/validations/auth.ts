/**
 * Auth form schemas: reuse the shared contracts schemas so frontend and backend rules never drift.
 */

import * as z from "zod"
import {
  ForgotPasswordSchema,
  passwordSchema,
  SignInSchema,
  SignUpSchema,
  VerifyEmailSchema,
} from "@linkcraft/contracts"

// Re-export shared sign-in validation so login form uses the exact backend contract.
export const loginSchema = SignInSchema

// `terms` is a UI-only checkbox; it is not part of the API payload, so it is added here, not in contracts.
export const signupSchema =SignUpSchema.extend({
  terms: z.boolean().refine((v) => v, "Accept the terms to continue."),
})

// Used on the forgot-password page to validate the email before requesting a reset link.
export const resetSchema = ForgotPasswordSchema

// Wraps the shared password strength rules for the reset-password form.
export const newPasswordSchema = z.object({ password: passwordSchema })

// Reuses shared backend rules for email + 6-digit verification OTP.
export const verifyEmailSchema = VerifyEmailSchema

export type LoginData = z.infer<typeof loginSchema>
export type SignupData = z.infer<typeof signupSchema>
export type ResetData = z.infer<typeof resetSchema>
export type NewPasswordData = z.infer<typeof newPasswordSchema>
export type VerifyEmailData = z.infer<typeof verifyEmailSchema>
