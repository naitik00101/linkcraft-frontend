import type {
  AuthResponse,
  AuthUser,
  ChangePasswordDto,
  ForgotPasswordDto,
  MessageResponse,
  ResetPasswordDto,
  SignInDto,
  SignUpDto,
} from "@linkcraft/contracts"

import { apiRequest } from "@/lib/api/client"

export const authApi = {
  signUp: (dto: SignUpDto) =>
    apiRequest<MessageResponse>("/auth/sign-up", { method: "POST", body: dto }),

  signIn: (dto: SignInDto) =>
    apiRequest<AuthResponse>("/auth/sign-in", { method: "POST", body: dto }),

  verifyEmail: (token: string) =>
    apiRequest<MessageResponse>("/auth/verify-email", { query: { token } }),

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

  signOut: () =>
    apiRequest<MessageResponse>("/auth/sign-out", { method: "POST" }),

  me: () => apiRequest<AuthUser>("/auth/me", { auth: true }),
}
