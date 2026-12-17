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

export type EducationLevel =
  | 'high_school'
  | 'technical'
  | 'technologist'
  | 'undergraduate'
  | 'specialization'
  | 'master'
  | 'doctorate'

export interface Education {
  id: number
  institution: string
  title: string
  level: EducationLevel
  start_date: string
  end_date: string | null
  is_current: boolean
  description: string | null
}

// Body of POST and PUT /me/educations. Empty strings arrive at Laravel as null
export interface EducationInput {
  institution: string
  title: string
  level: EducationLevel
  start_date: string
  end_date: string
  is_current: boolean
  description: string
}

export interface WorkExperience {
  id: number
  company: string
  position: string
  start_date: string
  end_date: string | null
  is_current: boolean
  responsibilities: string
  achievements: string | null
}

// Body of POST and PUT /me/work-experiences. Empty strings arrive at Laravel as null
export interface WorkExperienceInput {
  company: string
  position: string
  start_date: string
  end_date: string
  is_current: boolean
  responsibilities: string
  achievements: string
}

export type ReferenceType = 'professional' | 'personal'

export interface Reference {
  id: number
  full_name: string
  type: ReferenceType
  company: string | null
  position: string | null
  phone: string
  email: string | null
}

// Body of POST and PUT /me/references. Empty strings arrive at Laravel as null
export interface ReferenceInput {
  full_name: string
  type: ReferenceType
  company: string
  position: string
  phone: string
  email: string
}

export type SkillCategory = 'technical' | 'soft' | 'tool' | 'other'

export type SkillLevel = 'basic' | 'intermediate' | 'advanced' | 'expert'

export interface Skill {
  id: number
  name: string
  category: SkillCategory
  level: SkillLevel
}

// Body of POST and PUT /me/skills
export interface SkillInput {
  name: string
  category: SkillCategory
  level: SkillLevel
}

export interface Course {
  id: number
  name: string
  institution: string
  completed_at: string
  expires_at: string | null
  has_certificate: boolean
}

// Body of POST and PUT /me/courses. The certificate has its own endpoints
export interface CourseInput {
  name: string
  institution: string
  completed_at: string
  expires_at: string
}

// Common European Framework of Reference (CEFR) levels
export type LanguageLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' | 'native'

// A language of the catalog plus the data of the pivot table language_user.
// id is the id of the language in the catalog
export interface UserLanguage extends Language {
  level: LanguageLevel
  certification: string | null
}

// Body of POST /me/languages
export interface UserLanguageInput {
  language_id: number
  level: LanguageLevel
  certification: string
}

// Body of PUT /me/languages/{language}: the language itself cannot change
export type UserLanguageUpdateInput = Omit<UserLanguageInput, 'language_id'>

// GET /me/cv: the whole CV in one response, each section in the order of its own endpoint
export interface Cv {
  email: string
  profile: Profile | null
  educations: Education[]
  work_experiences: WorkExperience[]
  references: Reference[]
  skills: Skill[]
  languages: UserLanguage[]
  courses: Course[]
}
