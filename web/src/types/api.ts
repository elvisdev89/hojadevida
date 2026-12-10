export interface DataResponse<T> {
  data: T
}

export interface User {
  id: number
  email: string
  created_at: string
}

export interface AuthPayload {
  token: string
  user: User
}

export interface Language {
  id: number
  code: string
  name: string
}
