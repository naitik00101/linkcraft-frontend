/**
 * Thin client wrappers for authentication endpoints (sign-up, sign-in, verification, password reset, session).
 */

import type {
  AuthResponse,
  AuthUser,
  ChangePasswordDto,
  ForgotPasswordDto,
  MessageResponse,
  ResetPasswordDto,
  SignInDto,
  SignUpDto,
  VerifyEmailDto,
} from "@linkcraft/contracts"

import { apiRequest } from "@/lib/api/client"

// Grouped auth API calls; `auth: true` attaches the bearer/cookie session when required by the backend.
export const authApi = {
  signUp: (dto: SignUpDto) => {
    // console.debug("[authApi] signUp", dto.email)
    return apiRequest<MessageResponse>("/auth/sign-up", { method: "POST", body: dto })
  },

  signIn: (dto: SignInDto) => {
    // console.debug("[authApi] signIn", dto.email)
    return apiRequest<AuthResponse>("/auth/sign-in", { method: "POST", body: dto })
  },

  googleExchange: (code: string) =>
    apiRequest<AuthResponse>("/auth/google/exchange", { method: "POST", body: { code } }),

  verifyEmail: (dto: VerifyEmailDto) =>
    apiRequest<MessageResponse>("/auth/verify-email", {
      method: "POST",
      body: dto,
    }),

  resendVerification: (email: string) =>
    apiRequest<MessageResponse>("/auth/resend-verification", {
      method: "POST",
      body: { email },
    }),

  forgotPassword: (dto: ForgotPasswordDto) =>
    apiRequest<MessageResponse>("/auth/forgot-password", {
      method: "POST",
      body: dto,
    }),

  resetPassword: (dto: ResetPasswordDto) =>
    apiRequest<MessageResponse>("/auth/reset-password", {
      method: "POST",
      body: dto,
    }),

  changePassword: (dto: ChangePasswordDto) =>
    apiRequest<MessageResponse>("/auth/change-password", {
      method: "POST",
      body: dto,
      auth: true,
    }),

  signOut: () => {
    // console.debug("[authApi] signOut")
    return apiRequest<MessageResponse>("/auth/sign-out", { method: "POST" })
  },

  me: () => apiRequest<AuthUser>("/auth/me", { auth: true }),
}
