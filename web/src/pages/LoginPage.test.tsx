import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { tokenStorage } from '../lib/api.ts'
import { jsonResponse, mockFetch } from '../test/http.ts'
import { renderWithProviders } from '../test/render.tsx'
import LoginPage from './LoginPage.tsx'

async function fillAndSubmit() {
  const user = userEvent.setup()

  await user.type(screen.getByLabelText('Email'), 'ana@example.com')
  await user.type(screen.getByLabelText('Password'), 'password123')
  await user.click(screen.getByRole('button', { name: 'Log in' }))
}

test('shows the error of Laravel under the email field', async () => {
  mockFetch(
    jsonResponse(422, {
      message: 'These credentials do not match our records.',
      errors: { email: ['These credentials do not match our records.'] },
    }),
  )
  renderWithProviders(<LoginPage />)

  await fillAndSubmit()

  // findBy... waits until the element appears (the request is asynchronous)
  expect(
    await screen.findByText('These credentials do not match our records.'),
  ).toBeInTheDocument()
  expect(tokenStorage.get()).toBeNull()
})

test('stores the token after a successful login', async () => {
  const fetch = mockFetch(
    jsonResponse(200, {
      data: {
        token: 'new-token',
        user: { id: 1, email: 'ana@example.com', created_at: '2026-01-01' },
      },
    }),
  )
  renderWithProviders(<LoginPage />)

  await fillAndSubmit()

  await waitFor(() => expect(tokenStorage.get()).toBe('new-token'))
  expect(fetch).toHaveBeenCalledWith(
    expect.stringMatching(/\/auth\/login$/),
    expect.objectContaining({
      method: 'POST',
      body: JSON.stringify({
        email: 'ana@example.com',
        password: 'password123',
      }),
    }),
  )
})

test('shows a general message when the server cannot be reached', async () => {
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(
    new TypeError('Failed to fetch'),
  )
  renderWithProviders(<LoginPage />)

  await fillAndSubmit()

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Could not connect to the server. Try again later.',
  )
})
