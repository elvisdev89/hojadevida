import { useMutation } from '@tanstack/react-query'
import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../auth/useAuth.ts'
import TextField from '../components/TextField.tsx'
import { getErrorMessage, getFieldErrors } from '../lib/formErrors.ts'

interface RegisterInput {
  email: string
  password: string
  passwordConfirmation: string
}

function RegisterPage() {
  const { register } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [passwordConfirmation, setPasswordConfirmation] = useState('')

  const registerRequest = useMutation({
    mutationFn: (input: RegisterInput) =>
      register(input.email, input.password, input.passwordConfirmation),
  })

  const errors = getFieldErrors(registerRequest.error)
  const message = getErrorMessage(registerRequest.error)

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    registerRequest.mutate({ email, password, passwordConfirmation })
  }

  return (
    <main className="mx-auto max-w-sm p-8">
      <h1 className="text-2xl font-bold">Register</h1>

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
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
          errors={errors.password}
        />
        <TextField
          label="Confirm password"
          name="password_confirmation"
          type="password"
          autoComplete="new-password"
          value={passwordConfirmation}
          onChange={setPasswordConfirmation}
          errors={errors.password_confirmation}
        />

        <button
          type="submit"
          disabled={registerRequest.isPending}
          className="w-full rounded bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {registerRequest.isPending ? 'Creating account...' : 'Create account'}
        </button>
      </form>

      <p className="mt-6 text-sm">
        Already have an account?{' '}
        <Link to="/login" className="text-blue-700 underline">
          Log in
        </Link>
      </p>
    </main>
  )
}

export default RegisterPage
