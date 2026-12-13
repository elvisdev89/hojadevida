import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type ReactNode } from 'react'
import { ApiError, apiRequest, tokenStorage } from '../lib/api.ts'
import type { AuthPayload, DataResponse, User } from '../types/api.ts'
import { AuthContext, type AuthStatus } from './AuthContext'

interface AuthProviderProps {
  children: ReactNode
}

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<User | null>(null)

  const [status, setStatus] = useState<AuthStatus>(() =>
    tokenStorage.get() === null ? 'guest' : 'loading',
  )

  useEffect(() => {
    if (tokenStorage.get() === null) {
      return
    }

    let ignore = false

    apiRequest<DataResponse<User>>('/me')
      .then((response) => {
        if (!ignore) {
          setUser(response.data)
          setStatus('authenticated')
        }
      })
      .catch((error: unknown) => {
        if (ignore) {
          return
        }

        if (error instanceof ApiError && error.status === 401) {
          tokenStorage.clear()
        }

        setStatus('guest')
      })

    return () => {
      ignore = true
    }
  }, [])

  function startSession(payload: AuthPayload): void {
    tokenStorage.set(payload.token)
    setUser(payload.user)
    setStatus('authenticated')
  }

  async function login(email: string, password: string): Promise<void> {
    const response = await apiRequest<DataResponse<AuthPayload>>(
      '/auth/login',
      {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      },
    )

    startSession(response.data)
  }

  async function register(
    email: string,
    password: string,
    passwordConfirmation: string,
  ): Promise<void> {
    const response = await apiRequest<DataResponse<AuthPayload>>(
      '/auth/register',
      {
        method: 'POST',
        body: JSON.stringify({
          email,
          password,
          password_confirmation: passwordConfirmation,
        }),
      },
    )

    startSession(response.data)
  }

  async function logout(): Promise<void> {
    try {
      await apiRequest<void>('/auth/logout', { method: 'POST' })
    } catch {
      // The token may have already expired: the local logout must happen anyway
    }

    tokenStorage.clear()
    queryClient.clear()
    setUser(null)
    setStatus('guest')
  }

  return (
    <AuthContext value={{ user, status, login, register, logout }}>
      {children}
    </AuthContext>
  )
}
