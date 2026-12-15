import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../lib/api.ts'
import type {
  DataResponse,
  WorkExperience,
  WorkExperienceInput,
} from '../types/api.ts'

const workExperiencesKey = ['work-experiences']

export function useWorkExperiences() {
  return useQuery({
    queryKey: workExperiencesKey,
    queryFn: async () => {
      const response = await apiRequest<DataResponse<WorkExperience[]>>(
        '/me/work-experiences',
      )

      return response.data
    },
  })
}

export function useWorkExperience(id: number) {
  return useQuery({
    queryKey: [...workExperiencesKey, id],
    queryFn: async () => {
      const response = await apiRequest<DataResponse<WorkExperience>>(
        `/me/work-experiences/${id}`,
      )

      return response.data
    },
  })
}

// Like educations, the API sorts the list: ask for it again after every change
export function useCreateWorkExperience() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: WorkExperienceInput) =>
      apiRequest<DataResponse<WorkExperience>>('/me/work-experiences', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: workExperiencesKey }),
  })
}

export function useUpdateWorkExperience(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: WorkExperienceInput) =>
      apiRequest<DataResponse<WorkExperience>>(`/me/work-experiences/${id}`, {
        method: 'PUT',
        body: JSON.stringify(input),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: workExperiencesKey }),
  })
}

export function useDeleteWorkExperience() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) =>
      apiRequest<void>(`/me/work-experiences/${id}`, { method: 'DELETE' }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: workExperiencesKey }),
  })
}
