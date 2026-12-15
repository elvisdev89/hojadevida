import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../lib/api.ts'
import type { DataResponse, Education, EducationInput } from '../types/api.ts'

// ['educations'] is the list and ['educations', 7] one record: invalidating
// ['educations'] marks both as stale, because query keys match by prefix
const educationsKey = ['educations']

export function useEducations() {
  return useQuery({
    queryKey: educationsKey,
    queryFn: async () => {
      const response =
        await apiRequest<DataResponse<Education[]>>('/me/educations')

      return response.data
    },
  })
}

export function useEducation(id: number) {
  return useQuery({
    queryKey: [...educationsKey, id],
    queryFn: async () => {
      const response = await apiRequest<DataResponse<Education>>(
        `/me/educations/${id}`,
      )

      return response.data
    },
  })
}

// The API sorts the list (current studies first, then by start date): instead of
// inserting the new record in the right place by hand, ask for the list again
export function useCreateEducation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: EducationInput) =>
      apiRequest<DataResponse<Education>>('/me/educations', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: educationsKey }),
  })
}

export function useUpdateEducation(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: EducationInput) =>
      apiRequest<DataResponse<Education>>(`/me/educations/${id}`, {
        method: 'PUT',
        body: JSON.stringify(input),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: educationsKey }),
  })
}

export function useDeleteEducation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) =>
      apiRequest<void>(`/me/educations/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: educationsKey }),
  })
}
