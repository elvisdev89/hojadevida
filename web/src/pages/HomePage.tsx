import { useAuth } from '../auth/useAuth.ts'

function HomePage() {
  const { user, logout } = useAuth()

  if (user === null) {
    return null
  }

  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-2xl font-bold">CV</h1>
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
    </main>
  )
}

export default HomePage
