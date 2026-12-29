import type { User } from './api.ts'

// Remembers who is signed in on this browser. Only the token is trusted: the
// server verifies it and looks up the role before any screen is shown.
const KEY = 'counterly.user'

export function getUser(): User | null {
  const saved = sessionStorage.getItem(KEY) ?? localStorage.getItem(KEY)
  const user: User | null = saved ? JSON.parse(saved) : null
  // Sessions from before tokens existed have to sign in again.
  return user?.token ? user : null
}

export function saveUser(user: User, remember: boolean) {
  clearUser()
  ;(remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(user))
}

export function clearUser() {
  sessionStorage.removeItem(KEY)
  localStorage.removeItem(KEY)
}
