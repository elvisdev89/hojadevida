import { Link } from 'react-router'

function LoginPage() {
  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-2xl font-bold">Log in</h1>
      <p className="mt-4 text-sm text-gray-600">Coming soon.</p>
      <Link to="/" className="mt-6 inline-block text-blue-700 underline">
        Back
      </Link>
    </main>
  )
}

export default LoginPage
