import { useNavigate, useParams } from 'react-router'
import { getErrorMessage } from '../../lib/formErrors.ts'
import { useReference, useUpdateReference } from '../../queries/references.ts'
import type { ReferenceInput } from '../../types/api.ts'
import ReferenceForm from './ReferenceForm.tsx'

function ReferenceEditPage() {
  const id = Number(useParams().id)
  const reference = useReference(id)
  const updateReference = useUpdateReference(id)
  const navigate = useNavigate()

  function handleSubmit(values: ReferenceInput) {
    updateReference.mutate(values, {
      onSuccess: () => navigate('/references'),
    })
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Edit reference</h1>

      {reference.isPending && (
        <p className="mt-6 text-sm text-gray-500">Loading...</p>
      )}
      {reference.isError && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {getErrorMessage(reference.error)}
        </p>
      )}
      {reference.isSuccess && (
        <ReferenceForm
          reference={reference.data}
          submitLabel="Save"
          isPending={updateReference.isPending}
          error={updateReference.error}
          onSubmit={handleSubmit}
        />
      )}
    </>
  )
}

export default ReferenceEditPage
