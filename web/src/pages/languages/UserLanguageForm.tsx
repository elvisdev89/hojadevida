import { useState, type SubmitEvent } from 'react'
import { Link } from 'react-router'
import SelectField from '../../components/SelectField.tsx'
import TextField from '../../components/TextField.tsx'
import { getErrorMessage, getFieldErrors } from '../../lib/formErrors.ts'
import { languageLevelOptions } from '../../lib/labels.ts'
import type {
  LanguageLevel,
  UserLanguage,
  UserLanguageInput,
} from '../../types/api.ts'

// A <select> works with strings: language_id becomes a number on submit
interface FormValues {
  language_id: string
  level: LanguageLevel
  certification: string
}

interface UserLanguageFormProps {
  // Create: the languages that can still be added. Edit: the language being edited
  languageOptions?: { value: string; label: string }[]
  userLanguage?: UserLanguage
  submitLabel: string
  isPending: boolean
  error: unknown
  onSubmit: (values: UserLanguageInput) => void
}

function UserLanguageForm({
  languageOptions = [],
  userLanguage,
  submitLabel,
  isPending,
  error,
  onSubmit,
}: UserLanguageFormProps) {
  const [values, setValues] = useState<FormValues>(() => ({
    language_id: String(userLanguage?.id ?? languageOptions[0]?.value ?? ''),
    level: userLanguage?.level ?? 'B1',
    certification: userLanguage?.certification ?? '',
  }))

  const errors = getFieldErrors(error)
  const message = getErrorMessage(error)

  function updateField<K extends keyof FormValues>(
    field: K,
    value: FormValues[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit({ ...values, language_id: Number(values.language_id) })
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
      {message !== null && (
        <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
          {message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {/* The language cannot change once added: to change it, remove it and add another */}
        {userLanguage === undefined && (
          <SelectField
            label="Language"
            name="language_id"
            value={values.language_id}
            options={languageOptions}
            onChange={(value) => updateField('language_id', value)}
            errors={errors.language_id}
          />
        )}
        <SelectField
          label="Level"
          name="level"
          value={values.level}
          options={languageLevelOptions}
          onChange={(value) => updateField('level', value)}
          errors={errors.level}
        />
        <TextField
          label="Certification (optional)"
          name="certification"
          value={values.certification}
          onChange={(value) => updateField('certification', value)}
          errors={errors.certification}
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
          to="/languages"
          className="rounded border border-gray-300 px-4 py-2 hover:bg-gray-100"
        >
          Cancel
        </Link>
      </div>
    </form>
  )
}

export default UserLanguageForm
