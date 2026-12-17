import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../lib/api.ts'
import type {
  DataResponse,
  Language,
  UserLanguage,
  UserLanguageInput,
  UserLanguageUpdateInput,
} from '../types/api.ts'

// The public catalog (GET /languages) only changes with a seeder: staleTime
// Infinity keeps it in the cache without asking for it again
export function useLanguageCatalog() {
  return useQuery({
    queryKey: ['language-catalog'],
    queryFn: async () => {
      const response = await apiRequest<DataResponse<Language[]>>('/languages')

      return response.data
    },
    staleTime: Infinity,
  })
}

const userLanguagesKey = ['user-languages']

// There is no GET /me/languages/{language}: the edit page also uses this list
export function useUserLanguages() {
  return useQuery({
    queryKey: userLanguagesKey,
    queryFn: async () => {
      const response =
        await apiRequest<DataResponse<UserLanguage[]>>('/me/languages')

      return response.data
    },
  })
}

// The API sorts the list by name: ask for it again after every change
export function useCreateUserLanguage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: UserLanguageInput) =>
      apiRequest<DataResponse<UserLanguage>>('/me/languages', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: userLanguagesKey }),
  })
}

// languageId is the id of the language in the catalog, not of a row of the pivot
export function useUpdateUserLanguage(languageId: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: UserLanguageUpdateInput) =>
      apiRequest<DataResponse<UserLanguage>>(`/me/languages/${languageId}`, {
        method: 'PUT',
        body: JSON.stringify(input),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: userLanguagesKey }),
  })
}

export function useDeleteUserLanguage() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (languageId: number) =>
      apiRequest<void>(`/me/languages/${languageId}`, { method: 'DELETE' }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: userLanguagesKey }),
  })
}
