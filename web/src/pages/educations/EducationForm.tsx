import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import CheckboxField from '../../components/CheckboxField.tsx'
import SelectField from '../../components/SelectField.tsx'
import TextAreaField from '../../components/TextAreaField.tsx'
import TextField from '../../components/TextField.tsx'
import { getErrorMessage, getFieldErrors } from '../../lib/formErrors.ts'
import { educationLevelOptions } from '../../lib/labels.ts'
import type { Education, EducationInput } from '../../types/api.ts'

function toFormValues(education?: Education): EducationInput {
  return {
    institution: education?.institution ?? '',
    title: education?.title ?? '',
    level: education?.level ?? 'undergraduate',
    start_date: education?.start_date ?? '',
    end_date: education?.end_date ?? '',
    is_current: education?.is_current ?? false,
    description: education?.description ?? '',
  }
}

interface EducationFormProps {
  // Without a record the form starts empty (create); with one, filled in (edit)
  education?: Education
  submitLabel: string
  isPending: boolean
  error: unknown
  onSubmit: (values: EducationInput) => void
}

// The page decides what saving means (POST or PUT); the form only collects the values
function EducationForm({
  education,
  submitLabel,
  isPending,
  error,
  onSubmit,
}: EducationFormProps) {
  const [values, setValues] = useState<EducationInput>(() =>
    toFormValues(education),
  )

  const errors = getFieldErrors(error)
  const message = getErrorMessage(error)

  function updateField<K extends keyof EducationInput>(
    field: K,
    value: EducationInput[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  // A current study has no end date: the API rejects one (prohibited_if_accepted)
  function updateIsCurrent(isCurrent: boolean) {
    setValues((current) => ({
      ...current,
      is_current: isCurrent,
      end_date: isCurrent ? '' : current.end_date,
    }))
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

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Title"
          name="title"
          value={values.title}
          onChange={(value) => updateField('title', value)}
          errors={errors.title}
        />
        <TextField
          label="Institution"
          name="institution"
          value={values.institution}
          onChange={(value) => updateField('institution', value)}
          errors={errors.institution}
        />
        <SelectField
          label="Level"
          name="level"
          value={values.level}
          options={educationLevelOptions}
          onChange={(value) => updateField('level', value)}
          errors={errors.level}
        />
        <TextField
          label="Start date"
          name="start_date"
          type="date"
          value={values.start_date}
          onChange={(value) => updateField('start_date', value)}
          errors={errors.start_date}
        />
      </div>

      <CheckboxField
        label="I am currently studying here"
        name="is_current"
        checked={values.is_current}
        onChange={updateIsCurrent}
        errors={errors.is_current}
      />

      {!values.is_current && (
        <TextField
          label="End date"
          name="end_date"
          type="date"
          value={values.end_date}
          onChange={(value) => updateField('end_date', value)}
          errors={errors.end_date}
        />
      )}

      <TextAreaField
        label="Description (optional)"
        name="description"
        value={values.description}
        onChange={(value) => updateField('description', value)}
        errors={errors.description}
      />

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-50"
        >
          {isPending ? 'Saving...' : submitLabel}
        </button>
        <Link
          to="/educations"
          className="rounded border border-gray-300 px-4 py-2 hover:bg-gray-100"
        >
          Cancel
        </Link>
      </div>
    </form>
  )
}

export default EducationForm
