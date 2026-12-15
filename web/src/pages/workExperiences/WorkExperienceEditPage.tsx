import { useNavigate, useParams } from 'react-router'
import { getErrorMessage } from '../../lib/formErrors.ts'
import {
  useUpdateWorkExperience,
  useWorkExperience,
} from '../../queries/workExperiences.ts'
import type { WorkExperienceInput } from '../../types/api.ts'
import WorkExperienceForm from './WorkExperienceForm.tsx'

function WorkExperienceEditPage() {
  const id = Number(useParams().id)
  const workExperience = useWorkExperience(id)
  const updateWorkExperience = useUpdateWorkExperience(id)
  const navigate = useNavigate()

  function handleSubmit(values: WorkExperienceInput) {
    updateWorkExperience.mutate(values, {
      onSuccess: () => navigate('/work-experiences'),
    })
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Edit work experience</h1>

      {workExperience.isPending && (
        <p className="mt-6 text-sm text-gray-500">Loading...</p>
      )}
      {workExperience.isError && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {getErrorMessage(workExperience.error)}
        </p>
      )}
      {workExperience.isSuccess && (
        <WorkExperienceForm
          workExperience={workExperience.data}
          submitLabel="Save"
          isPending={updateWorkExperience.isPending}
          error={updateWorkExperience.error}
          onSubmit={handleSubmit}
        />
      )}
    </>
  )
}

export default WorkExperienceEditPage
