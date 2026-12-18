import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../auth/useAuth.ts'
import TextField from '../components/TextField.tsx'
import { ApiError, type ValidationErrors } from '../lib/api.ts'

function LoginPage() {
  const { login, sessionExpired } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<ValidationErrors>({})
  const [message, setMessage] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    setSubmitting(true)
    setErrors({})
    setMessage(null)

    try {
      await login(email, password)
    } catch (error) {
      if (error instanceof ApiError && error.status === 422) {
        setErrors(error.errors)
      } else if (error instanceof ApiError) {
        setMessage(error.message)
      } else {
        setMessage('Could not connect to the server. Try again later')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="mx-auto max-w-sm p-8">
      <h1 className="text-2xl font-bold">Log in</h1>
      {sessionExpired && (
        <p
          role="status"
          className="mt-4 rounded bg-amber-50 p-3 text-sm text-amber-800"
        >
          Your session has expired. Please log in again.
        </p>
      )}
      <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
        {message !== null && (
          <p
            role="alert"
            className="rounded bg-red-50 p-3 text-sm text-red-700"
          >
            {message}
          </p>
        )}

        <TextField
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={setEmail}
          errors={errors.email}
        />
        <TextField
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
          errors={errors.password}
        />

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {submitting ? 'Logging in...' : 'Log in'}
        </button>
      </form>

      <p className="mt-6 text-sm">
        No account?{' '}
        <Link to="/register" className="text-blue-700 underline">
          Register
        </Link>
      </p>
    </main>
  )
}

export default LoginPage
