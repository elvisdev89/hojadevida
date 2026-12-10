import { Link } from 'react-router'
import { useAuth } from '../auth/useAuth.ts'

function HomePage() {
  const { status, user, logout } = useAuth()

  if (status === 'loading') {
    return <main className="p-8 text-sm text-gray-500">Loading...</main>
  }

  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-2xl font-bold">CV</h1>
      {user !== null ? (
        <div className="mt-4 space-y-4">
          <p>
            Signed in as <strong>{user.email}</strong>
          </p>
          <button
            type="button"
            onClick={logout}
            className="rounded border border-gray-300 px-4 py-2 text-sm hover:bg-gray-100"
          >
            Log out
          </button>
        </div>
      ) : (
        <nav className="mt-6 flex gap-4">
          <Link to="/login" className="text-blue-700 underline">
            Log in
          </Link>
          <Link to="/register" className="text-blue-700 underline">
            Register
          </Link>
        </nav>
      )}
    </main>
  )
}

export default HomePage
