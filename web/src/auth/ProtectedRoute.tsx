import { Navigate, Outlet } from 'react-router'
import { useAuth } from './useAuth.ts'

export function ProtectedRoute() {
  const { status } = useAuth()

  if (status === 'loading') {
    return <p className="p-8 text-sm text-gray-500">Loading...</p>
  }

  if (status === 'guest') {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
