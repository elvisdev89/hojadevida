import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../lib/api.ts'
import type { DataResponse, Profile, ProfileInput } from '../types/api.ts'

const profileKey = ['profile']

export function useProfile() {
  return useQuery({
    queryKey: profileKey,
    queryFn: async () => {
      const response =
        await apiRequest<DataResponse<Profile | null>>('/me/profile')

      return response.data
    },
  })
}

export function useUpdateProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (input: ProfileInput) => {
      const response = await apiRequest<DataResponse<Profile>>('/me/profile', {
        method: 'PUT',
        body: JSON.stringify(input),
      })

      return response.data
    },

    onSuccess: (profile) => {
      queryClient.setQueryData(profileKey, profile)
    },
  })
}
