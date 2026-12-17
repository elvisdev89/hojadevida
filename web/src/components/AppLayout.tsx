import { NavLink, Outlet } from 'react-router'
import { useAuth } from '../auth/useAuth.ts'

const mainLinks = [
  { to: '/', label: 'My CV' },
  { to: '/profile', label: 'Profile' },
]

// Same order as the sections of the CV
const sectionLinks = [
  { to: '/work-experiences', label: 'Experience' },
  { to: '/educations', label: 'Education' },
  { to: '/courses', label: 'Courses' },
  { to: '/skills', label: 'Skills' },
  { to: '/languages', label: 'Languages' },
  { to: '/references', label: 'References' },
]

function NavList({ links }: { links: { to: string; label: string }[] }) {
  return (
    <ul className="flex gap-1 md:flex-col">
      {links.map((link) => (
        <li key={link.to}>
          <NavLink
            to={link.to}
            end={link.to === '/'}
            className={({ isActive }) =>
              `block rounded px-3 py-1.5 whitespace-nowrap ${
                isActive
                  ? 'bg-blue-50 font-semibold text-blue-700'
                  : 'text-gray-700 hover:bg-gray-100'
              }`
            }
          >
            {link.label}
          </NavLink>
        </li>
      ))}
    </ul>
  )
}

function AppLayout() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center gap-6 px-4 py-3">
          <span className="font-bold">CV</span>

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

      {/* Small screens: the menu is a row that scrolls sideways above the page.
          From md (768px): a column on the left */}
      <div className="mx-auto max-w-5xl px-4 py-6 md:flex md:gap-8">
        <nav className="flex gap-1 overflow-x-auto border-b border-gray-200 pb-3 text-sm md:w-44 md:shrink-0 md:flex-col md:gap-3 md:border-r md:border-b-0 md:pr-4 md:pb-0">
          <NavList links={mainLinks} />
          <NavList links={sectionLinks} />
        </nav>

        <main className="mt-6 min-w-0 flex-1 md:mt-0">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppLayout
