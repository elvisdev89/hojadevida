import { screen } from '@testing-library/react'
import { Route, Routes } from 'react-router'
import { expect, test, vi } from 'vitest'
import { tokenStorage } from '../lib/api.ts'
import LoginPage from '../pages/LoginPage.tsx'
import SkillsPage from '../pages/skills/SkillsPage.tsx'
import { jsonResponse } from '../test/http.ts'
import { renderWithProviders } from '../test/render.tsx'
import { ProtectedRoute } from './ProtectedRoute.tsx'

test('a rejected token sends the user to the login page', async () => {
  tokenStorage.set('expired-token')
  // Each call to fetch gets the next response: GET /me works, the next request fails
  vi.spyOn(globalThis, 'fetch')
    .mockResolvedValueOnce(
      jsonResponse(200, {
        data: { id: 1, email: 'ana@example.com', created_at: '2026-01-01' },
      }),
    )
    .mockResolvedValueOnce(jsonResponse(401, { message: 'Unauthenticated.' }))

  renderWithProviders(
    <Routes>
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<SkillsPage />} />
      </Route>
      <Route path="/login" element={<LoginPage />} />
    </Routes>,
  )

  expect(
    await screen.findByText('Your session has expired. Please log in again.'),
  ).toBeInTheDocument()
  expect(tokenStorage.get()).toBeNull()
})
