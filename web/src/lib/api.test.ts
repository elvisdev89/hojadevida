import { describe, expect, test, vi } from 'vitest'
import { jsonResponse, mockFetch } from '../test/http.ts'
import {
  ApiError,
  apiDownload,
  apiRequest,
  setUnauthorizedHandler,
  tokenStorage,
} from './api.ts'

describe('apiRequest', () => {
  test('sends the stored token as a Bearer header', async () => {
    tokenStorage.set('secret-token')
    const fetch = mockFetch(jsonResponse(200, { data: [] }))

    await apiRequest('/me/skills')

    const headers = new Headers(fetch.mock.calls[0][1]?.headers)
    expect(headers.get('Authorization')).toBe('Bearer secret-token')
    expect(headers.get('Accept')).toBe('application/json')
  })

  test('sends no Authorization header without a token', async () => {
    const fetch = mockFetch(jsonResponse(200, { data: [] }))

    await apiRequest('/languages')

    const headers = new Headers(fetch.mock.calls[0][1]?.headers)
    expect(headers.has('Authorization')).toBe(false)
  })

  test('sends JSON bodies with a JSON Content-Type', async () => {
    const fetch = mockFetch(jsonResponse(201, { data: {} }))

    await apiRequest('/me/skills', { method: 'POST', body: '{}' })

    const headers = new Headers(fetch.mock.calls[0][1]?.headers)
    expect(headers.get('Content-Type')).toBe('application/json')
  })

  test('lets the browser set the Content-Type of FormData', async () => {
    const fetch = mockFetch(jsonResponse(200, { data: {} }))

    await apiRequest('/me/profile/photo', {
      method: 'POST',
      body: new FormData(),
    })

    const headers = new Headers(fetch.mock.calls[0][1]?.headers)
    expect(headers.has('Content-Type')).toBe(false)
  })

  test('returns the parsed body', async () => {
    mockFetch(jsonResponse(200, { data: { id: 1 } }))

    await expect(apiRequest('/me/skills/1')).resolves.toEqual({
      data: { id: 1 },
    })
  })

  test('returns undefined for 204 No Content', async () => {
    mockFetch(new Response(null, { status: 204 }))

    await expect(
      apiRequest('/me/skills/1', { method: 'DELETE' }),
    ).resolves.toBeUndefined()
  })

  test('throws an ApiError with the validation errors of a 422', async () => {
    mockFetch(
      jsonResponse(422, {
        message: 'The name field is required.',
        errors: { name: ['The name field is required.'] },
      }),
    )

    const error = await apiRequest('/me/skills', {
      method: 'POST',
      body: '{}',
    }).catch((caught: unknown) => caught)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      status: 422,
      message: 'The name field is required.',
      errors: { name: ['The name field is required.'] },
    })
  })
})

describe('unauthorized handler', () => {
  test('is called when the API rejects the token', async () => {
    const handler = vi.fn()
    setUnauthorizedHandler(handler)
    tokenStorage.set('expired-token')
    mockFetch(jsonResponse(401, { message: 'Unauthenticated.' }))

    await expect(apiRequest('/me/skills')).rejects.toBeInstanceOf(ApiError)
    expect(handler).toHaveBeenCalledOnce()

    setUnauthorizedHandler(null)
  })

  test('is not called for a 401 without a token', async () => {
    const handler = vi.fn()
    setUnauthorizedHandler(handler)
    mockFetch(jsonResponse(401, { message: 'Unauthenticated.' }))

    await expect(apiRequest('/me/skills')).rejects.toBeInstanceOf(ApiError)
    expect(handler).not.toHaveBeenCalled()

    setUnauthorizedHandler(null)
  })
})

describe('apiDownload', () => {
  // jsdom has no object URLs and cannot download files: replace those parts
  function stubDownload() {
    URL.createObjectURL = vi.fn(() => 'blob:fake-url')
    URL.revokeObjectURL = vi.fn()

    return vi
      .spyOn(HTMLAnchorElement.prototype, 'click')
      .mockImplementation(() => {})
  }

  test('uses the file name sent by the API', async () => {
    const click = stubDownload()
    mockFetch(
      new Response('pdf content', {
        headers: {
          'Content-Disposition': 'attachment; filename=ana-perez-cv.pdf',
        },
      }),
    )

    await apiDownload('/me/cv/pdf', 'cv.pdf')

    // mock.contexts holds the "this" of each call: the <a> that was clicked
    const link = click.mock.contexts[0] as HTMLAnchorElement
    expect(link.download).toBe('ana-perez-cv.pdf')
    expect(link.href).toBe('blob:fake-url')
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:fake-url')
  })

  test('uses the fallback name when the header cannot be read', async () => {
    const click = stubDownload()
    mockFetch(new Response('pdf content'))

    await apiDownload('/me/cv/pdf', 'cv.pdf')

    const link = click.mock.contexts[0] as HTMLAnchorElement
    expect(link.download).toBe('cv.pdf')
  })
})
