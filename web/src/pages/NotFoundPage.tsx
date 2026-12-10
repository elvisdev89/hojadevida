import { Link } from 'react-router'

function NotFoundPage() {
  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <Link to="/" className="mt-6 inline-block text-blue-700 underline">
        Go home
      </Link>
    </main>
  )
}

export default NotFoundPage
