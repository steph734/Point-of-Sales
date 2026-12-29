const API_URL = 'http://localhost:3001/api'

export type Branch = { id: number | string; name: string }
export type User = {
  id: number | string
  fullName: string
  email: string
  branchId: number | string
  role: string
  token?: string
}

export class ApiError extends Error {
  status: number
  constructor(message: string, status = 0) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string, body?: object, token?: string): Promise<T> {
  let response: Response
  try {
    response = await fetch(API_URL + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body && JSON.stringify(body),
    })
  } catch {
    throw new ApiError("Can't reach the server. Check that it's running and try again.")
  }

  const data = await response.json().catch(() => null)
  if (!response.ok || data === null) {
    throw new ApiError(data?.error ?? `Request failed (${response.status}).`, response.status)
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

/** The signed-in user as the database has them now, including their role. */
export const getMe = (token: string) => request<User>('/me', undefined, token)

export const logIn = (credentials: { email: string; password: string }) =>
  request<User>('/login', credentials)
