import { ApiError, type ValidationErrors } from './api.ts'

export function getFieldErrors(error: unknown): ValidationErrors {
  return error instanceof ApiError && error.status === 422 ? error.errors : {}
}

export function getErrorMessage(error: unknown): string | null {
  if (error === null || error === undefined) {
    return null
  }

  if (error instanceof ApiError) {
    return error.status === 422 ? null : error.message
  }

  return 'Could not connect to the server. Try again later.'
}
