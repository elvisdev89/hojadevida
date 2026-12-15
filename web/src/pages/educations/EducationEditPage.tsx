import { useNavigate, useParams } from 'react-router'
import { getErrorMessage } from '../../lib/formErrors.ts'
import { useEducation, useUpdateEducation } from '../../queries/educations.ts'
import type { EducationInput } from '../../types/api.ts'
import EducationForm from './EducationForm.tsx'

function EducationEditPage() {
  // /educations/:id/edit: route parameters always arrive as strings
  const id = Number(useParams().id)
  const education = useEducation(id)
  const updateEducation = useUpdateEducation(id)
  const navigate = useNavigate()

  function handleSubmit(values: EducationInput) {
    updateEducation.mutate(values, {
      onSuccess: () => navigate('/educations'),
    })
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Edit education</h1>

      {education.isPending && (
        <p className="mt-6 text-sm text-gray-500">Loading...</p>
      )}
      {education.isError && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {getErrorMessage(education.error)}
        </p>
      )}
      {education.isSuccess && (
        <EducationForm
          education={education.data}
          submitLabel="Save"
          isPending={updateEducation.isPending}
          error={updateEducation.error}
          onSubmit={handleSubmit}
        />
      )}
    </>
  )
}

export default EducationEditPage
