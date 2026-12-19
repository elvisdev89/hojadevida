import { Navigate, Outlet, useLocation } from 'react-router'
import { getRedirectPath } from './redirect.ts'
import { useAuth } from './useAuth.ts'

export function GuestRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return <p className="p-8 text-sm text-gray-500">Loading...</p>
  }

  if (status === 'authenticated') {
    // After login or register: back to the page that was requested, or home
    return <Navigate to={getRedirectPath(location.state)} replace />
  }

  return <Outlet />
}
