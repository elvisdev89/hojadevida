import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import CheckboxField from '../../components/CheckboxField.tsx'
import TextAreaField from '../../components/TextAreaField.tsx'
import TextField from '../../components/TextField.tsx'
import { getErrorMessage, getFieldErrors } from '../../lib/formErrors.ts'
import type { WorkExperience, WorkExperienceInput } from '../../types/api.ts'

function toFormValues(workExperience?: WorkExperience): WorkExperienceInput {
  return {
    company: workExperience?.company ?? '',
    position: workExperience?.position ?? '',
    start_date: workExperience?.start_date ?? '',
    end_date: workExperience?.end_date ?? '',
    is_current: workExperience?.is_current ?? false,
    responsibilities: workExperience?.responsibilities ?? '',
    achievements: workExperience?.achievements ?? '',
  }
}

interface WorkExperienceFormProps {
  workExperience?: WorkExperience
  submitLabel: string
  isPending: boolean
  error: unknown
  onSubmit: (values: WorkExperienceInput) => void
}

function WorkExperienceForm({
  workExperience,
  submitLabel,
  isPending,
  error,
  onSubmit,
}: WorkExperienceFormProps) {
  const [values, setValues] = useState<WorkExperienceInput>(() =>
    toFormValues(workExperience),
  )

  const errors = getFieldErrors(error)
  const message = getErrorMessage(error)

  function updateField<K extends keyof WorkExperienceInput>(
    field: K,
    value: WorkExperienceInput[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  // A current job has no end date: the API rejects one (prohibited_if_accepted)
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
          label="Position"
          name="position"
          value={values.position}
          onChange={(value) => updateField('position', value)}
          errors={errors.position}
        />
        <TextField
          label="Company"
          name="company"
          value={values.company}
          onChange={(value) => updateField('company', value)}
          errors={errors.company}
        />
        <TextField
          label="Start date"
          name="start_date"
          type="date"
          value={values.start_date}
          onChange={(value) => updateField('start_date', value)}
          errors={errors.start_date}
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
      </div>

      <CheckboxField
        label="I currently work here"
        name="is_current"
        checked={values.is_current}
        onChange={updateIsCurrent}
        errors={errors.is_current}
      />

      <TextAreaField
        label="Responsibilities"
        name="responsibilities"
        value={values.responsibilities}
        onChange={(value) => updateField('responsibilities', value)}
        errors={errors.responsibilities}
      />
      <TextAreaField
        label="Achievements (optional)"
        name="achievements"
        value={values.achievements}
        onChange={(value) => updateField('achievements', value)}
        errors={errors.achievements}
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
          to="/work-experiences"
          className="rounded border border-gray-300 px-4 py-2 hover:bg-gray-100"
        >
          Cancel
        </Link>
      </div>
    </form>
  )
}

export default WorkExperienceForm
