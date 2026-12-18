const API_URL = import.meta.env.VITE_API_URL
const TOKEN_KEY = 'token'

export type ValidationErrors = Record<string, string[]>

// Error response from the API: status code, message and, for 422, the errors of each field
export class ApiError extends Error {
  readonly status: number
  readonly errors: ValidationErrors

  constructor(status: number, message: string, errors: ValidationErrors = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.errors = errors
  }
}

export const tokenStorage = {
  get: (): string | null => localStorage.getItem(TOKEN_KEY),
  set: (token: string): void => localStorage.setItem(TOKEN_KEY, token),
  clear: (): void => localStorage.removeItem(TOKEN_KEY),
}

// Called when the API rejects the token (401): AuthProvider registers it to end the session
let unauthorizedHandler: (() => void) | null = null

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler
}

// Sends the request with the common headers and throws ApiError when it fails
async function send(path: string, options: RequestInit): Promise<Response> {
  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')

  // FormData (file uploads) sets its own Content-Type with the multipart boundary
  if (options.body !== undefined && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  const token = tokenStorage.get()
  if (token !== null) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const response = await fetch(`${API_URL}${path}`, { ...options, headers })

  // A 401 to a request that carried a token: it expired or was revoked.
  // Without a token, a 401 is just "log in first" and needs no handling here
  if (response.status === 401 && token !== null) {
    unauthorizedHandler?.()
  }

  if (!response.ok) {
    const body = await response.json()

    throw new ApiError(
      response.status,
      body.message ?? response.statusText,
      body.errors,
    )
  }

  return response
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await send(path, options)

  // 204 No Content (logout, delete): there is no body to read
  if (response.status === 204) {
    return undefined as T
  }

  return (await response.json()) as T
}

// "attachment; filename=aws-certified-developer.pdf" -> "aws-certified-developer.pdf"
function getFilename(disposition: string | null): string | null {
  const match = disposition?.match(/filename="?([^";]+)"?/)

  return match?.[1] ?? null
}

// A link to a protected file cannot carry the Bearer token, so the file is
// fetched as a Blob and handed to the browser through a temporary object URL
export async function apiDownload(
  path: string,
  fallbackFilename: string,
): Promise<void> {
  const response = await send(path, {})
  const blob = await response.blob()
  const filename =
    getFilename(response.headers.get('Content-Disposition')) ?? fallbackFilename

  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
