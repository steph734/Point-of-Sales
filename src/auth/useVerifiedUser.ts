import { useEffect, useState } from 'react'
import { ApiError, getMe, type User } from './api.ts'
import { clearUser } from './session.ts'

type Result = { token: string; user?: User; error?: string }

/**
 * Asks the server who the token belongs to and what role they have now.
 * Rechecks on every page change, so a changed role applies on the next click.
 */
export function useVerifiedUser(token: string | undefined, page: string) {
  const [result, setResult] = useState<Result>()
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!token) return
    let ignore = false
    getMe(token).then(
      (user) => {
        if (!ignore) setResult({ token, user })
      },
      (error: ApiError) => {
        if (ignore) return
        if (error.status === 401) {
          clearUser()
          window.location.replace('#/signin')
        }
        setResult({ token, error: error.message })
      },
    )
    return () => {
      ignore = true
    }
  }, [token, page, attempt])

  const current = result?.token === token ? result : undefined
  return {
    user: current?.user,
    error: current?.error,
    retry: () => {
      setResult(undefined)
      setAttempt((n) => n + 1)
    },
  }
}
