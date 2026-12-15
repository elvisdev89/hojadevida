import { useNavigate } from 'react-router'
import { useCreateSkill } from '../../queries/skills.ts'
import type { SkillInput } from '../../types/api.ts'
import SkillForm from './SkillForm.tsx'

function SkillCreatePage() {
  const createSkill = useCreateSkill()
  const navigate = useNavigate()

  function handleSubmit(values: SkillInput) {
    createSkill.mutate(values, {
      onSuccess: () => navigate('/skills'),
    })
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Add skill</h1>
      <SkillForm
        submitLabel="Add"
        isPending={createSkill.isPending}
        error={createSkill.error}
        onSubmit={handleSubmit}
      />
    </>
  )
}

export default SkillCreatePage
