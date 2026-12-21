import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import { tokenStorage } from '../lib/api.ts'
import { jsonResponse, mockFetch } from '../test/http.ts'
import { renderWithProviders } from '../test/render.tsx'
import RegisterPage from './RegisterPage.tsx'

async function fillAndSubmit() {
  const user = userEvent.setup()

  await user.type(screen.getByLabelText('Email'), 'ana@example.com')
  await user.type(screen.getByLabelText('Password'), 'password123')
  await user.type(screen.getByLabelText('Confirm password'), 'password124')
  await user.click(screen.getByRole('button', { name: 'Create account' }))
}

test('shows the errors of Laravel under their fields', async () => {
  mockFetch(
    jsonResponse(422, {
      message: 'The password field confirmation does not match.',
      errors: { password: ['The password field confirmation does not match.'] },
    }),
  )
  renderWithProviders(<RegisterPage />)

  await fillAndSubmit()

  expect(await screen.findByLabelText('Password')).toHaveAccessibleDescription(
    'The password field confirmation does not match.',
  )
  expect(screen.queryByRole('alert')).not.toBeInTheDocument()
})

test('shows a general message when the server cannot be reached', async () => {
  vi.spyOn(globalThis, 'fetch').mockRejectedValue(
    new TypeError('Failed to fetch'),
  )
  renderWithProviders(<RegisterPage />)

  await fillAndSubmit()

  expect(await screen.findByRole('alert')).toHaveTextContent(
    'Could not connect to the server. Try again later.',
  )
})

test('sends the confirmation and stores the token', async () => {
  const fetch = mockFetch(
    jsonResponse(201, {
      data: {
        token: 'new-token',
        user: { id: 1, email: 'ana@example.com', created_at: '2026-01-01' },
      },
    }),
  )
  renderWithProviders(<RegisterPage />)

  await fillAndSubmit()

  await waitFor(() => expect(tokenStorage.get()).toBe('new-token'))
  expect(fetch).toHaveBeenCalledWith(
    expect.stringMatching(/\/auth\/register$/),
    expect.objectContaining({
      body: JSON.stringify({
        email: 'ana@example.com',
        password: 'password123',
        password_confirmation: 'password124',
      }),
    }),
  )
})
