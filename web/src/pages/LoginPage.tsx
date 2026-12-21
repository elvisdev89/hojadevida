import { useMutation } from '@tanstack/react-query'
import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../auth/useAuth.ts'
import TextField from '../components/TextField.tsx'
import { getErrorMessage, getFieldErrors } from '../lib/formErrors.ts'

function LoginPage() {
  const { login, sessionExpired } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // useMutation replaces the submitting, errors and message states and the try/catch
  const loginRequest = useMutation({
    mutationFn: (credentials: { email: string; password: string }) =>
      login(credentials.email, credentials.password),
  })

  const errors = getFieldErrors(loginRequest.error)
  const message = getErrorMessage(loginRequest.error)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    loginRequest.mutate({ email, password })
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
          disabled={loginRequest.isPending}
          className="w-full rounded bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {loginRequest.isPending ? 'Logging in...' : 'Log in'}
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
