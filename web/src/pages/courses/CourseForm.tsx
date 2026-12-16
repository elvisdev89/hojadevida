import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import TextField from '../../components/TextField.tsx'
import { getErrorMessage, getFieldErrors } from '../../lib/formErrors.ts'
import type { Course, CourseInput } from '../../types/api.ts'

function toFormValues(course?: Course): CourseInput {
  return {
    name: course?.name ?? '',
    institution: course?.institution ?? '',
    completed_at: course?.completed_at ?? '',
    expires_at: course?.expires_at ?? '',
  }
}

interface CourseFormProps {
  course?: Course
  submitLabel: string
  isPending: boolean
  error: unknown
  onSubmit: (values: CourseInput) => void
}

function CourseForm({
  course,
  submitLabel,
  isPending,
  error,
  onSubmit,
}: CourseFormProps) {
  const [values, setValues] = useState<CourseInput>(() => toFormValues(course))

  const errors = getFieldErrors(error)
  const message = getErrorMessage(error)

  function updateField<K extends keyof CourseInput>(
    field: K,
    value: CourseInput[K],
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

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Name"
          name="name"
          value={values.name}
          onChange={(value) => updateField('name', value)}
          errors={errors.name}
        />
        <TextField
          label="Institution"
          name="institution"
          value={values.institution}
          onChange={(value) => updateField('institution', value)}
          errors={errors.institution}
        />
        <TextField
          label="Completed on"
          name="completed_at"
          type="date"
          value={values.completed_at}
          onChange={(value) => updateField('completed_at', value)}
          errors={errors.completed_at}
        />
        <TextField
          label="Expires on (optional)"
          name="expires_at"
          type="date"
          value={values.expires_at}
          onChange={(value) => updateField('expires_at', value)}
          errors={errors.expires_at}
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
          to="/courses"
          className="rounded border border-gray-300 px-4 py-2 hover:bg-gray-100"
        >
          Cancel
        </Link>
      </div>
    </form>
  )
}

export default CourseForm
