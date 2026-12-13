import { useState, type SubmitEvent } from 'react'
import ProfilePhoto from '../components/ProfilePhoto.tsx'
import SelectField from '../components/SelectField.tsx'
import TextAreaField from '../components/TextAreaField.tsx'
import TextField from '../components/TextField.tsx'
import { getErrorMessage, getFieldErrors } from '../lib/formErrors.ts'
import { useProfile, useUpdateProfile } from '../queries/profile.ts'
import type { IdentificationType, Profile, ProfileInput } from '../types/api.ts'

const identificationTypes: { value: IdentificationType; label: string }[] = [
  { value: 'CC', label: 'Citizenship card' },
  { value: 'CE', label: 'Foreigner ID' },
  { value: 'TI', label: 'Identity card' },
  { value: 'PA', label: 'Passport' },
  { value: 'PPT', label: 'Temporary protection permit' },
]

function toFormValues(profile: Profile | null): ProfileInput {
  return {
    first_name: profile?.first_name ?? '',
    last_name: profile?.last_name ?? '',
    identification_type: profile?.identification_type ?? 'CC',
    identification_number: profile?.identification_number ?? '',
    birth_date: profile?.birth_date ?? '',
    phone: profile?.phone ?? '',
    address: profile?.address ?? '',
    city: profile?.city ?? '',
    summary: profile?.summary ?? '',
  }
}

function ProfileForm({ profile }: { profile: Profile | null }) {
  const updateProfile = useUpdateProfile()
  const [values, setValues] = useState<ProfileInput>(() =>
    toFormValues(profile),
  )

  const errors = getFieldErrors(updateProfile.error)
  const message = getErrorMessage(updateProfile.error)

  function updateField<K extends keyof ProfileInput>(
    field: K,
    value: ProfileInput[K],
  ) {
    setValues((current) => ({ ...current, [field]: value }))
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    updateProfile.mutate(values)
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
      {message !== null && (
        <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">
          {message}
        </p>
      )}
      {updateProfile.isSuccess && (
        <p
          role="status"
          className="rounded bg-green-50 p-3 text-sm text-green-800"
        >
          Profile saved.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="First name"
          name="first_name"
          autoComplete="given-name"
          value={values.first_name}
          onChange={(value) => updateField('first_name', value)}
          errors={errors.first_name}
        />
        <TextField
          label="Last name"
          name="last_name"
          autoComplete="family-name"
          value={values.last_name}
          onChange={(value) => updateField('last_name', value)}
          errors={errors.last_name}
        />
        <SelectField
          label="Identification type"
          name="identification_type"
          value={values.identification_type}
          options={identificationTypes}
          onChange={(value) => updateField('identification_type', value)}
          errors={errors.identification_type}
        />
        <TextField
          label="Identification number"
          name="identification_number"
          value={values.identification_number}
          onChange={(value) => updateField('identification_number', value)}
          errors={errors.identification_number}
        />
        <TextField
          label="Birth date"
          name="birth_date"
          type="date"
          autoComplete="bday"
          value={values.birth_date}
          onChange={(value) => updateField('birth_date', value)}
          errors={errors.birth_date}
        />
        <TextField
          label="Phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          value={values.phone}
          onChange={(value) => updateField('phone', value)}
          errors={errors.phone}
        />
        <TextField
          label="City"
          name="city"
          autoComplete="address-level2"
          value={values.city}
          onChange={(value) => updateField('city', value)}
          errors={errors.city}
        />
        <TextField
          label="Address (optional)"
          name="address"
          autoComplete="street-address"
          value={values.address}
          onChange={(value) => updateField('address', value)}
          errors={errors.address}
        />
      </div>

      <TextAreaField
        label="Summary (optional)"
        name="summary"
        value={values.summary}
        onChange={(value) => updateField('summary', value)}
        errors={errors.summary}
      />

      <button
        type="submit"
        disabled={updateProfile.isPending}
        className="rounded bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:opacity-50"
      >
        {updateProfile.isPending ? 'Saving...' : 'Save'}
      </button>
    </form>
  )
}

function ProfilePage() {
  const profile = useProfile()

  return (
    <>
      <h1 className="text-2xl font-bold">Profile</h1>

      {profile.isPending && (
        <p className="mt-6 text-sm text-gray-500">Loading...</p>
      )}
      {profile.isError && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {getErrorMessage(profile.error)}
        </p>
      )}
      {profile.isSuccess && (
        <>
          {/* The API needs an existing profile to store the photo (404 otherwise) */}
          {profile.data !== null ? (
            <ProfilePhoto photoUrl={profile.data.photo_url} />
          ) : (
            <p className="mt-6 text-sm text-gray-600">
              Save your profile to add a photo.
            </p>
          )}
          <ProfileForm profile={profile.data} />
        </>
      )}
    </>
  )
}

export default ProfilePage
