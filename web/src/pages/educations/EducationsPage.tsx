import { Link } from 'react-router'
import { formatPeriod } from '../../lib/dates.ts'
import { getErrorMessage } from '../../lib/formErrors.ts'
import { educationLevelLabels } from '../../lib/labels.ts'
import { useDeleteEducation, useEducations } from '../../queries/educations.ts'
import type { Education } from '../../types/api.ts'

function EducationsPage() {
  const educations = useEducations()
  const deleteEducation = useDeleteEducation()

  function handleDelete(education: Education) {
    if (window.confirm(`Delete "${education.title}"?`)) {
      deleteEducation.mutate(education.id)
    }
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Education</h1>
        <Link
          to="/educations/new"
          className="rounded bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
        >
          Add education
        </Link>
      </div>

      {deleteEducation.isError && (
        <p
          role="alert"
          className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700"
        >
          {getErrorMessage(deleteEducation.error)}
        </p>
      )}

      {educations.isPending && (
        <p className="mt-6 text-sm text-gray-500">Loading...</p>
      )}
      {educations.isError && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {getErrorMessage(educations.error)}
        </p>
      )}
      {educations.isSuccess && educations.data.length === 0 && (
        <p className="mt-6 text-gray-600">
          You have not added any education yet.
        </p>
      )}

      {educations.isSuccess && educations.data.length > 0 && (
        <ul className="mt-6 space-y-3">
          {educations.data.map((education) => (
            <li
              key={education.id}
              className="flex items-start justify-between gap-4 rounded border border-gray-200 bg-white p-4"
            >
              <div>
                <p className="font-semibold">{education.title}</p>
                <p className="text-sm text-gray-700">
                  {education.institution} ·{' '}
                  {educationLevelLabels[education.level]}
                </p>
                <p className="text-sm text-gray-500">
                  {formatPeriod(education.start_date, education.end_date)}
                </p>
              </div>

              <div className="flex shrink-0 gap-2 text-sm">
                <Link
                  to={`/educations/${education.id}/edit`}
                  className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-100"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(education)}
                  disabled={deleteEducation.isPending}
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

export default EducationsPage
