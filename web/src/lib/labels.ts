import type { EducationLevel, ReferenceType } from '../types/api.ts'

// Record<EducationLevel, string> forces a label for every level, like a PHP match
export const educationLevelLabels: Record<EducationLevel, string> = {
  high_school: 'High school',
  technical: 'Technical degree',
  technologist: 'Technologist degree',
  undergraduate: "Bachelor's degree",
  specialization: 'Specialization',
  master: "Master's degree",
  doctorate: 'Doctorate',
}

// Object.keys() returns string[]: the cast is safe because the keys are exactly the levels
export const educationLevelOptions = (
  Object.keys(educationLevelLabels) as EducationLevel[]
).map((value) => ({ value, label: educationLevelLabels[value] }))

export const referenceTypeLabels: Record<ReferenceType, string> = {
  professional: 'Professional',
  personal: 'Personal',
}

export const referenceTypeOptions = (
  Object.keys(referenceTypeLabels) as ReferenceType[]
).map((value) => ({ value, label: referenceTypeLabels[value] }))
