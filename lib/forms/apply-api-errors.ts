import { ApiError, errorMessage, isReportedGlobally } from "@/lib/api/client"

export function applyApiErrors(
  error: unknown,
  setFieldError?: (path: string, message: string) => void,
  setFormError?: (message: string) => void
): boolean {
  const fields = error instanceof ApiError ? error.fieldErrors : []
  if (setFieldError) fields.forEach((f) => setFieldError(f.path, f.message))
  if (setFormError && !isReportedGlobally(error)) setFormError(errorMessage(error))
  return Boolean(setFieldError) && fields.length > 0
}
