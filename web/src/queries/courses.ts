import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiDownload, apiRequest } from '../lib/api.ts'
import type { Course, CourseInput, DataResponse } from '../types/api.ts'

const coursesKey = ['courses']

export function useCourses() {
  return useQuery({
    queryKey: coursesKey,
    queryFn: async () => {
      const response = await apiRequest<DataResponse<Course[]>>('/me/courses')

      return response.data
    },
  })
}

export function useCourse(id: number) {
  return useQuery({
    queryKey: [...coursesKey, id],
    queryFn: async () => {
      const response = await apiRequest<DataResponse<Course>>(
        `/me/courses/${id}`,
      )

      return response.data
    },
  })
}

// The API sorts the list (most recent first): ask for it again
export function useCreateCourse() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CourseInput) =>
      apiRequest<DataResponse<Course>>('/me/courses', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: coursesKey }),
  })
}

export function useUpdateCourse(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CourseInput) =>
      apiRequest<DataResponse<Course>>(`/me/courses/${id}`, {
        method: 'PUT',
        body: JSON.stringify(input),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: coursesKey }),
  })
}

export function useDeleteCourse() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) =>
      apiRequest<void>(`/me/courses/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: coursesKey }),
  })
}

// has_certificate changes in the course and in the list: invalidate both.
// onSuccess returns the promise, so the mutation stays pending until they reload
export function useUploadCertificate(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (file: File) => {
      const body = new FormData()
      body.append('certificate', file)

      return apiRequest<DataResponse<Course>>(`/me/courses/${id}/certificate`, {
        method: 'POST',
        body,
      })
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: coursesKey }),
  })
}

export function useDeleteCertificate(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () =>
      apiRequest<void>(`/me/courses/${id}/certificate`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: coursesKey }),
  })
}

// Not a cached query: downloading is an action with its own pending and error state
export function useDownloadCertificate() {
  return useMutation({
    mutationFn: (course: Course) =>
      apiDownload(`/me/courses/${course.id}/certificate`, 'certificate'),
  })
}
