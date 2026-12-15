import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import SelectField from '../../components/SelectField.tsx'
import TextField from '../../components/TextField.tsx'
import { getErrorMessage, getFieldErrors } from '../../lib/formErrors.ts'
import { skillCategoryOptions, skillLevelOptions } from '../../lib/labels.ts'
import type { Skill, SkillInput } from '../../types/api.ts'

function toFormValues(skill?: Skill): SkillInput {
  return {
    name: skill?.name ?? '',
    category: skill?.category ?? 'technical',
    level: skill?.level ?? 'intermediate',
  }
}

interface SkillFormProps {
  skill?: Skill
  submitLabel: string
  isPending: boolean
  error: unknown
  onSubmit: (values: SkillInput) => void
}

function SkillForm({
  skill,
  submitLabel,
  isPending,
  error,
  onSubmit,
}: SkillFormProps) {
  const [values, setValues] = useState<SkillInput>(() => toFormValues(skill))

  const errors = getFieldErrors(error)
  const message = getErrorMessage(error)

  function updateField<K extends keyof SkillInput>(
    field: K,
    value: SkillInput[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit(values)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
      {message !== null && (
        <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
          {message}
        </p>
      )}

      <TextField
        label="Name"
        name="name"
        value={values.name}
        onChange={(value) => updateField('name', value)}
        errors={errors.name}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <SelectField
          label="Category"
          name="category"
          value={values.category}
          options={skillCategoryOptions}
          onChange={(value) => updateField('category', value)}
          errors={errors.category}
        />
        <SelectField
          label="Level"
          name="level"
          value={values.level}
          options={skillLevelOptions}
          onChange={(value) => updateField('level', value)}
          errors={errors.level}
        />
      </div>

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {isPending ? 'Saving...' : submitLabel}
        </button>
        <Link
          to="/skills"
          className="rounded border border-gray-300 px-4 py-2 hover:bg-gray-100"
        >
          Cancel
        </Link>
      </div>
    </form>
  )
}

export default SkillForm
