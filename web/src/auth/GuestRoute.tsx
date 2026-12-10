import { Navigate, Outlet } from 'react-router'
import { useAuth } from './useAuth.ts'

export function GuestRoute() {
  const { status } = useAuth()

  if (status === 'loading') {
    return <p className="p-8 text-sm text-gray-500">Loading...</p>
  }

  if (status === 'authenticated') {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
