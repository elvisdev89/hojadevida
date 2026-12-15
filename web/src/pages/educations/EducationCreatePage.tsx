import { useNavigate } from 'react-router'
import { useCreateEducation } from '../../queries/educations.ts'
import type { EducationInput } from '../../types/api.ts'
import EducationForm from './EducationForm.tsx'

function EducationCreatePage() {
  const createEducation = useCreateEducation()
  const navigate = useNavigate()

  function handleSubmit(values: EducationInput) {
    createEducation.mutate(values, {
      onSuccess: () => navigate('/educations'),
    })
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Add education</h1>
      <EducationForm
        submitLabel="Add"
        isPending={createEducation.isPending}
        error={createEducation.error}
        onSubmit={handleSubmit}
      />
    </>
  )
}

export default EducationCreatePage
