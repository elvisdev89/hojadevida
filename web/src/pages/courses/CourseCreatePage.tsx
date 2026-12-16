import { useNavigate } from 'react-router'
import { useCreateCourse } from '../../queries/courses.ts'
import type { CourseInput } from '../../types/api.ts'
import CourseForm from './CourseForm.tsx'

function CourseCreatePage() {
  const createCourse = useCreateCourse()
  const navigate = useNavigate()

  // The certificate belongs to an existing course: after creating it, go to
  // its edit page, where the certificate can be uploaded
  function handleSubmit(values: CourseInput) {
    createCourse.mutate(values, {
      onSuccess: (response) => navigate(`/courses/${response.data.id}/edit`),
    })
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Add course</h1>
      <p className="mt-1 text-sm text-gray-600">
        You can attach the certificate after saving the course.
      </p>
      <CourseForm
        submitLabel="Add"
        isPending={createCourse.isPending}
        error={createCourse.error}
        onSubmit={handleSubmit}
      />
    </>
  )
}

export default CourseCreatePage
