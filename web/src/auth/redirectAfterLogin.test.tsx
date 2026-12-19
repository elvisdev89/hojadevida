import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Route, Routes } from 'react-router'
import { expect, test } from 'vitest'
import LoginPage from '../pages/LoginPage.tsx'
import { jsonResponse, mockFetch } from '../test/http.ts'
import { renderWithProviders } from '../test/render.tsx'
import { GuestRoute } from './GuestRoute.tsx'
import { ProtectedRoute } from './ProtectedRoute.tsx'

// The same structure as App.tsx, with simple pages instead of the real ones
const routes = (
  <Routes>
    <Route element={<ProtectedRoute />}>
      <Route path="/" element={<p>Home page</p>} />
      <Route path="/courses/:id/edit" element={<p>Course edit page</p>} />
    </Route>
    <Route element={<GuestRoute />}>
      <Route path="/login" element={<LoginPage />} />
    </Route>
  </Routes>
)

async function logIn() {
  mockFetch(
    jsonResponse(200, {
      data: {
        token: 'new-token',
        user: { id: 1, email: 'ana@example.com', created_at: '2026-01-01' },
      },
    }),
  )
  const user = userEvent.setup()

  await user.type(screen.getByLabelText('Email'), 'ana@example.com')
  await user.type(screen.getByLabelText('Password'), 'password123')
  await user.click(screen.getByRole('button', { name: 'Log in' }))
}

test('after login, the user returns to the page they asked for', async () => {
  renderWithProviders(routes, '/courses/3/edit')

  // Without a session, ProtectedRoute sends the user to the login page
  expect(screen.getByRole('heading', { name: 'Log in' })).toBeInTheDocument()

  await logIn()

  expect(await screen.findByText('Course edit page')).toBeInTheDocument()
})

test('a login without a requested page goes home', async () => {
  renderWithProviders(routes, '/login')

  await logIn()

  expect(await screen.findByText('Home page')).toBeInTheDocument()
})
