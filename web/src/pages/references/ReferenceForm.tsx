import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import SelectField from '../../components/SelectField.tsx'
import TextField from '../../components/TextField.tsx'
import { getErrorMessage, getFieldErrors } from '../../lib/formErrors.ts'
import { referenceTypeOptions } from '../../lib/labels.ts'
import type { Reference, ReferenceInput } from '../../types/api.ts'

function toFormValues(reference?: Reference): ReferenceInput {
  return {
    full_name: reference?.full_name ?? '',
    type: reference?.type ?? 'professional',
    company: reference?.company ?? '',
    position: reference?.position ?? '',
    phone: reference?.phone ?? '',
    email: reference?.email ?? '',
  }
}

interface ReferenceFormProps {
  reference?: Reference
  submitLabel: string
  isPending: boolean
  error: unknown
  onSubmit: (values: ReferenceInput) => void
}

function ReferenceForm({
  reference,
  submitLabel,
  isPending,
  error,
  onSubmit,
}: ReferenceFormProps) {
  const [values, setValues] = useState<ReferenceInput>(() =>
    toFormValues(reference),
  )

  const errors = getFieldErrors(error)
  const message = getErrorMessage(error)

  // Company and position are required only for professional references
  // (required_if:type,professional); for personal ones they are optional
  const optional = values.type === 'personal' ? ' (optional)' : ''

  function updateField<K extends keyof ReferenceInput>(
    field: K,
    value: ReferenceInput[K],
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
          label="Full name"
          name="full_name"
          value={values.full_name}
          onChange={(value) => updateField('full_name', value)}
          errors={errors.full_name}
        />
        <SelectField
          label="Type"
          name="type"
          value={values.type}
          options={referenceTypeOptions}
          onChange={(value) => updateField('type', value)}
          errors={errors.type}
        />
        <TextField
          label={`Company${optional}`}
          name="company"
          value={values.company}
          onChange={(value) => updateField('company', value)}
          errors={errors.company}
        />
        <TextField
          label={`Position${optional}`}
          name="position"
          value={values.position}
          onChange={(value) => updateField('position', value)}
          errors={errors.position}
        />
        <TextField
          label="Phone"
          name="phone"
          type="tel"
          value={values.phone}
          onChange={(value) => updateField('phone', value)}
          errors={errors.phone}
        />
        <TextField
          label="Email (optional)"
          name="email"
          type="email"
          value={values.email}
          onChange={(value) => updateField('email', value)}
          errors={errors.email}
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
          to="/references"
          className="rounded border border-gray-300 px-4 py-2 hover:bg-gray-100"
        >
          Cancel
        </Link>
      </div>
    </form>
  )
}

export default ReferenceForm
