import { Link } from 'react-router'
import { getErrorMessage } from '../../lib/formErrors.ts'
import { referenceTypeLabels } from '../../lib/labels.ts'
import { useDeleteReference, useReferences } from '../../queries/references.ts'
import type { Reference } from '../../types/api.ts'

// "Developer · Acme", or only the part that exists
function formatWorkplace(reference: Reference): string | null {
  const parts = [reference.position, reference.company].filter(
    (part) => part !== null,
  )

  return parts.length > 0 ? parts.join(' · ') : null
}

function ReferencesPage() {
  const references = useReferences()
  const deleteReference = useDeleteReference()

  function handleDelete(reference: Reference) {
    if (window.confirm(`Delete "${reference.full_name}"?`)) {
      deleteReference.mutate(reference.id)
    }
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">References</h1>
        <Link
          to="/references/new"
          className="rounded bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
        >
          Add reference
        </Link>
      </div>

      {deleteReference.isError && (
        <p
          role="alert"
          className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700"
        >
          {getErrorMessage(deleteReference.error)}
        </p>
      )}

      {references.isPending && (
        <p className="mt-6 text-sm text-gray-500">Loading...</p>
      )}
      {references.isError && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {getErrorMessage(references.error)}
        </p>
      )}
      {references.isSuccess && references.data.length === 0 && (
        <p className="mt-6 text-gray-600">
          You have not added any references yet.
        </p>
      )}

      {references.isSuccess && references.data.length > 0 && (
        <ul className="mt-6 space-y-3">
          {references.data.map((reference) => {
            const workplace = formatWorkplace(reference)

            return (
              <li
                key={reference.id}
                className="flex items-start justify-between gap-4 rounded border border-gray-200 bg-white p-4"
              >
                <div>
                  <p className="font-semibold">
                    {reference.full_name}{' '}
                    <span className="ml-1 rounded bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
                      {referenceTypeLabels[reference.type]}
                    </span>
                  </p>
                  {workplace !== null && (
                    <p className="text-sm text-gray-700">{workplace}</p>
                  )}
                  <p className="text-sm text-gray-500">
                    {[reference.phone, reference.email]
                      .filter((part) => part !== null)
                      .join(' · ')}
                  </p>
                </div>

                <div className="flex shrink-0 gap-2 text-sm">
                  <Link
                    to={`/references/${reference.id}/edit`}
                    className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-100"
                  >
                    Edit
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(reference)}
                    disabled={deleteReference.isPending}
                    className="rounded border border-red-300 px-3 py-1 text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

export default ReferencesPage
