import { Link } from 'react-router'
import { formatMonthYear } from '../../lib/dates.ts'
import { getErrorMessage } from '../../lib/formErrors.ts'
import {
  useCourses,
  useDeleteCourse,
  useDownloadCertificate,
} from '../../queries/courses.ts'
import type { Course } from '../../types/api.ts'

function CoursesPage() {
  const courses = useCourses()
  const deleteCourse = useDeleteCourse()
  const downloadCertificate = useDownloadCertificate()

  function handleDelete(course: Course) {
    const warning = course.has_certificate
      ? ' Its certificate will also be deleted.'
      : ''

    if (window.confirm(`Delete "${course.name}"?${warning}`)) {
      deleteCourse.mutate(course.id)
    }
  }

  const actionError = deleteCourse.error ?? downloadCertificate.error

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Courses</h1>
        <Link
          to="/courses/new"
          className="rounded bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
        >
          Add course
        </Link>
      </div>

      {actionError !== null && (
        <p
          role="alert"
          className="mt-4 rounded bg-red-50 p-3 text-sm text-red-700"
        >
          {getErrorMessage(actionError)}
        </p>
      )}

      {courses.isPending && (
        <p className="mt-6 text-sm text-gray-500">Loading...</p>
      )}
      {courses.isError && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {getErrorMessage(courses.error)}
        </p>
      )}
      {courses.isSuccess && courses.data.length === 0 && (
        <p className="mt-6 text-gray-600">
          You have not added any courses yet.
        </p>
      )}

      {courses.isSuccess && courses.data.length > 0 && (
        <ul className="mt-6 space-y-3">
          {courses.data.map((course) => (
            <li
              key={course.id}
              className="flex items-start justify-between gap-4 rounded border border-gray-200 bg-white p-4"
            >
              <div>
                <p className="font-semibold">{course.name}</p>
                <p className="text-sm text-gray-700">{course.institution}</p>
                <p className="text-sm text-gray-500">
                  Completed {formatMonthYear(course.completed_at)}
                  {course.expires_at !== null &&
                    ` · Expires ${formatMonthYear(course.expires_at)}`}
                </p>
              </div>

              <div className="flex shrink-0 gap-2 text-sm">
                {course.has_certificate && (
                  <button
                    type="button"
                    onClick={() => downloadCertificate.mutate(course)}
                    disabled={downloadCertificate.isPending}
                    className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-100 disabled:opacity-50"
                  >
                    {/* variables is the argument of the running mutate(): it tells
                        which of the courses is downloading */}
                    {downloadCertificate.isPending &&
                    downloadCertificate.variables.id === course.id
                      ? 'Downloading...'
                      : 'Certificate'}
                  </button>
                )}
                <Link
                  to={`/courses/${course.id}/edit`}
                  className="rounded border border-gray-300 px-3 py-1 hover:bg-gray-100"
                >
                  Edit
                </Link>
                <button
                  type="button"
                  onClick={() => handleDelete(course)}
                  disabled={deleteCourse.isPending}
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

export default CoursesPage
