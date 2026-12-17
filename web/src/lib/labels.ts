import type {
  EducationLevel,
  LanguageLevel,
  ReferenceType,
  SkillCategory,
  SkillLevel,
} from '../types/api.ts'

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

export const skillCategoryLabels: Record<SkillCategory, string> = {
  technical: 'Technical',
  soft: 'Soft skills',
  tool: 'Tools',
  other: 'Other',
}

export const skillCategoryOptions = (
  Object.keys(skillCategoryLabels) as SkillCategory[]
).map((value) => ({ value, label: skillCategoryLabels[value] }))

export const skillLevelLabels: Record<SkillLevel, string> = {
  basic: 'Basic',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  expert: 'Expert',
}

export const skillLevelOptions = (
  Object.keys(skillLevelLabels) as SkillLevel[]
).map((value) => ({ value, label: skillLevelLabels[value] }))

export const languageLevelLabels: Record<LanguageLevel, string> = {
  A1: 'A1 (Beginner)',
  A2: 'A2 (Elementary)',
  B1: 'B1 (Intermediate)',
  B2: 'B2 (Upper intermediate)',
  C1: 'C1 (Advanced)',
  C2: 'C2 (Proficient)',
  native: 'Native',
}

export const languageLevelOptions = (
  Object.keys(languageLevelLabels) as LanguageLevel[]
).map((value) => ({ value, label: languageLevelLabels[value] }))
