import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../lib/api.ts'
import type { DataResponse, Reference, ReferenceInput } from '../types/api.ts'

const referencesKey = ['references']

export function useReferences() {
  return useQuery({
    queryKey: referencesKey,
    queryFn: async () => {
      const response =
        await apiRequest<DataResponse<Reference[]>>('/me/references')

      return response.data
    },
  })
}

export function useReference(id: number) {
  return useQuery({
    queryKey: [...referencesKey, id],
    queryFn: async () => {
      const response = await apiRequest<DataResponse<Reference>>(
        `/me/references/${id}`,
      )

      return response.data
    },
  })
}

// The API sorts the list (professional first, then by name): ask for it again
export function useCreateReference() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: ReferenceInput) =>
      apiRequest<DataResponse<Reference>>('/me/references', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: referencesKey }),
  })
}

export function useUpdateReference(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: ReferenceInput) =>
      apiRequest<DataResponse<Reference>>(`/me/references/${id}`, {
        method: 'PUT',
        body: JSON.stringify(input),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: referencesKey }),
  })
}

export function useDeleteReference() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) =>
      apiRequest<void>(`/me/references/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: referencesKey }),
  })
}
