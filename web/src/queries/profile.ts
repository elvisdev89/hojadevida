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

export function useUploadPhoto() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (photo: File) => {
      // multipart/form-data: apiRequest does not set Content-Type for FormData
      const body = new FormData()
      body.append('photo', photo)

      const response = await apiRequest<DataResponse<Profile>>(
        '/me/profile/photo',
        { method: 'POST', body },
      )

      return response.data
    },
    onSuccess: (profile) => {
      queryClient.setQueryData(profileKey, profile)
    },
  })
}

export function useDeletePhoto() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () =>
      apiRequest<void>('/me/profile/photo', { method: 'DELETE' }),
    // 204 has no body: remove the photo from the cached profile by hand
    onSuccess: () => {
      queryClient.setQueryData<Profile | null>(profileKey, (profile) =>
        profile ? { ...profile, photo_url: null } : profile,
      )
    },
  })
}
