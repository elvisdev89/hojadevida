import { useNavigate, useParams } from 'react-router'
import { getErrorMessage } from '../../lib/formErrors.ts'
import { useSkill, useUpdateSkill } from '../../queries/skills.ts'
import type { SkillInput } from '../../types/api.ts'
import SkillForm from './SkillForm.tsx'

function SkillEditPage() {
  const id = Number(useParams().id)
  const skill = useSkill(id)
  const updateSkill = useUpdateSkill(id)
  const navigate = useNavigate()

  function handleSubmit(values: SkillInput) {
    updateSkill.mutate(values, {
      onSuccess: () => navigate('/skills'),
    })
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Edit skill</h1>

      {skill.isPending && (
        <p className="mt-6 text-sm text-gray-500">Loading...</p>
      )}
      {skill.isError && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {getErrorMessage(skill.error)}
        </p>
      )}
      {skill.isSuccess && (
        <SkillForm
          skill={skill.data}
          submitLabel="Save"
          isPending={updateSkill.isPending}
          error={updateSkill.error}
          onSubmit={handleSubmit}
        />
      )}
    </>
  )
}

export default SkillEditPage
