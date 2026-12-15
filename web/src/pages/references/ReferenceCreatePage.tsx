import { useNavigate } from 'react-router'
import { useCreateReference } from '../../queries/references.ts'
import type { ReferenceInput } from '../../types/api.ts'
import ReferenceForm from './ReferenceForm.tsx'

function ReferenceCreatePage() {
  const createReference = useCreateReference()
  const navigate = useNavigate()

  function handleSubmit(values: ReferenceInput) {
    createReference.mutate(values, {
      onSuccess: () => navigate('/references'),
    })
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Add reference</h1>
      <ReferenceForm
        submitLabel="Add"
        isPending={createReference.isPending}
        error={createReference.error}
        onSubmit={handleSubmit}
      />
    </>
  )
}

export default ReferenceCreatePage
