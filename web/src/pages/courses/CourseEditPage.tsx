import { useNavigate, useParams } from 'react-router'
import { getErrorMessage } from '../../lib/formErrors.ts'
import { useCourse, useUpdateCourse } from '../../queries/courses.ts'
import type { CourseInput } from '../../types/api.ts'
import CourseCertificate from './CourseCertificate.tsx'
import CourseForm from './CourseForm.tsx'

function CourseEditPage() {
  const id = Number(useParams().id)
  const course = useCourse(id)
  const updateCourse = useUpdateCourse(id)
  const navigate = useNavigate()

  function handleSubmit(values: CourseInput) {
    updateCourse.mutate(values, {
      onSuccess: () => navigate('/courses'),
    })
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Edit course</h1>

      {course.isPending && (
        <p className="mt-6 text-sm text-gray-500">Loading...</p>
      )}
      {course.isError && (
        <p role="alert" className="mt-6 text-sm text-red-700">
          {getErrorMessage(course.error)}
        </p>
      )}
      {course.isSuccess && (
        <>
          <CourseForm
            course={course.data}
            submitLabel="Save"
            isPending={updateCourse.isPending}
            error={updateCourse.error}
            onSubmit={handleSubmit}
          />
          <CourseCertificate course={course.data} />
        </>
      )}
    </>
  )
}

export default CourseEditPage
