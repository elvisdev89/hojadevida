import { Link } from 'react-router'
import { formatPeriod } from '../../lib/dates.ts'
import { getErrorMessage } from '../../lib/formErrors.ts'
import {
  useDeleteWorkExperience,
  useWorkExperiences,
} from '../../queries/workExperiences.ts'
import type { WorkExperience } from '../../types/api.ts'

function WorkExperiencesPage() {
  const workExperiences = useWorkExperiences()
  const deleteWorkExperience = useDeleteWorkExperience()

  function handleDelete(workExperience: WorkExperience) {
    if (
      window.confirm(
        `Delete "${workExperience.position}" at ${workExperience.company}?`,
      )
    ) {
      deleteWorkExperience.mutate(workExperience.id)
    }
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Work experience</h1>
        <Link
          to="/work-experiences/new"
          className="rounded bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
        >
          Add work experience
        </Link>
      </div>

      {deleteWorkExperience.isError && (
        <p
          role="alert"
          className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700"
        >
          {getErrorMessage(deleteWorkExperience.error)}
        </p>
      )}

      {workExperiences.isPending && (
        <p className="mt-6 text-sm text-gray-500">Loading...</p>
      )}
      {workExperiences.isError && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {getErrorMessage(workExperiences.error)}
        </p>
      )}
      {workExperiences.isSuccess && workExperiences.data.length === 0 && (
        <p className="mt-6 text-gray-600">
          You have not added any work experience yet.
        </p>
      )}

      {workExperiences.isSuccess && workExperiences.data.length > 0 && (
        <ul className="mt-6 space-y-3">
          {workExperiences.data.map((workExperience) => (
            <li
              key={workExperience.id}
              className="flex items-start justify-between gap-4 rounded border border-gray-200 bg-white p-4"
            >
              <div>
                <p className="font-semibold">{workExperience.position}</p>
                <p className="text-sm text-gray-700">
                  {workExperience.company}
                </p>
                <p className="text-sm text-gray-500">
                  {formatPeriod(
                    workExperience.start_date,
                    workExperience.end_date,
                  )}
                </p>
              </div>

              <div className="flex shrink-0 gap-2 text-sm">
                <Link
                  to={`/work-experiences/${workExperience.id}/edit`}
                  className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-100"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(workExperience)}
                  disabled={deleteWorkExperience.isPending}
                  className="rounded border border-red-300 px-3 py-1 text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

export default WorkExperiencesPage
