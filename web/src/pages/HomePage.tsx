import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { apiRequest } from '../lib/api.ts'
import type { DataResponse, Language } from '../types/api.ts'

type ApiStatus = 'checking' | 'online' | 'offline'

function HomePage() {
  const [status, setStatus] = useState<ApiStatus>('checking')
  const [languageCount, setLanguageCount] = useState(0)

  // Temporary connection check: GET /languages is public, so it works without a token
  useEffect(() => {
    let ignore = false

    apiRequest<DataResponse<Language[]>>('/languages')
      .then((response) => {
        if (!ignore) {
          setLanguageCount(response.data.length)
          setStatus('online')
        }
      })
      .catch(() => {
        if (!ignore) {
          setStatus('offline')
        }
      })

    return () => {
      ignore = true
    }
  }, [])

  return (
    <main className="mx-auto max-w-md p-8">
      <h1 className="text-2xl font-bold">CV</h1>
      <p className="mt-4 text-sm">
        API:{' '}
        {status === 'checking' && (
          <span className="text-gray-500">checking...</span>
        )}
        {status === 'online' && (
          <span className="text-green-700">
            online ({languageCount} languages)
          </span>
        )}
        {status === 'offline' && <span className="text-red-700">offline</span>}
      </p>
      <nav className="mt-6 flex gap-4">
        <Link to="/login" className="text-blue-700 underline">
          Log in
        </Link>
        <Link to="/register" className="text-blue-700 underline">
          Register
        </Link>
      </nav>
    </main>
  )
}

export default HomePage
