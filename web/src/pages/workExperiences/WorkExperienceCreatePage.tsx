import { useNavigate } from 'react-router'
import { useCreateWorkExperience } from '../../queries/workExperiences.ts'
import type { WorkExperienceInput } from '../../types/api.ts'
import WorkExperienceForm from './WorkExperienceForm.tsx'

function WorkExperienceCreatePage() {
  const createWorkExperience = useCreateWorkExperience()
  const navigate = useNavigate()

  function handleSubmit(values: WorkExperienceInput) {
    createWorkExperience.mutate(values, {
      onSuccess: () => navigate('/work-experiences'),
    })
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Add work experience</h1>
      <WorkExperienceForm
        submitLabel="Add"
        isPending={createWorkExperience.isPending}
        error={createWorkExperience.error}
        onSubmit={handleSubmit}
      />
    </>
  )
}

export default WorkExperienceCreatePage
