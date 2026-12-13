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

export type IdentificationType = 'CC' | 'CE' | 'TI' | 'PA' | 'PPT'

export interface Profile {
  first_name: string
  last_name: string
  identification_type: IdentificationType
  identification_number: string
  birth_date: string
  phone: string
  address: string | null
  city: string
  summary: string | null
  photo_url: string | null
  updated_at: string
}

export interface ProfileInput {
  first_name: string
  last_name: string
  identification_type: IdentificationType
  identification_number: string
  birth_date: string
  phone: string
  address: string
  city: string
  summary: string
}
