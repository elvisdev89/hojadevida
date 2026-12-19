import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from './useAuth.ts'

export function ProtectedRoute() {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return <p className="p-8 text-sm text-gray-500">Loading...</p>
  }

  if (status === 'guest') {
    // Remember the requested page, so the login can come back to it
    const from = location.pathname + location.search + location.hash

    return <Navigate to="/login" replace state={{ from }} />
  }

  return <Outlet />
}
