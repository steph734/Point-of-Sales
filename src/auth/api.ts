const API_URL = 'http://localhost:3001/api'

export type Branch = { id: number | string; name: string }
export type User = {
  id: number | string
  fullName: string
  email: string
  branchId: number | string
  role: string
}

export class ApiError extends Error {}

async function request<T>(path: string, body?: object): Promise<T> {
  let response: Response
  try {
    response = await fetch(
      API_URL + path,
      body && {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      },
    )
  } catch {
    throw new ApiError("Can't reach the server. Check that it's running and try again.")
  }

  const data = await response.json().catch(() => null)
  if (!response.ok || data === null) {
    throw new ApiError(data?.error ?? `Request failed (${response.status}).`)
  }
  return data as T
}

export const getBranches = () => request<Branch[]>('/branches')

export const signUp = (account: {
  fullName: string
  branchId: Branch['id']
  email: string
  password: string
}) => request<unknown>('/signup', account)

export const logIn = (credentials: { email: string; password: string }) =>
  request<User>('/login', credentials)
