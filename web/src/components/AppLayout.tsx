import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../auth/useAuth.ts'

const links = [
  { to: '/', label: 'Home' },
  { to: '/profile', label: 'Profile' },
  { to: '/educations', label: 'Education' },
  { to: '/work-experiences', label: 'Experience' },
  { to: '/references', label: 'References' },
  { to: '/skills', label: 'Skills' },
  { to: '/courses', label: 'Courses' },
  { to: '/languages', label: 'Languages' },
]

function AppLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-3xl items-center gap-6 px-4 py-3">
          <span className="font-bold">CV</span>

          <nav className="flex gap-4 text-sm">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  isActive ? 'font-semibold text-blue-700' : 'text-gray-600'
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="text-gray-600">{user?.email}</span>
            <button
              type="button"
              onClick={logout}
              className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-100"
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}

export default AppLayout
