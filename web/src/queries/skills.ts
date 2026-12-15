import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiRequest } from '../lib/api.ts'
import type { DataResponse, Skill, SkillInput } from '../types/api.ts'

const skillsKey = ['skills']

export function useSkills() {
  return useQuery({
    queryKey: skillsKey,
    queryFn: async () => {
      const response = await apiRequest<DataResponse<Skill[]>>('/me/skills')

      return response.data
    },
  })
}

export function useSkill(id: number) {
  return useQuery({
    queryKey: [...skillsKey, id],
    queryFn: async () => {
      const response = await apiRequest<DataResponse<Skill>>(`/me/skills/${id}`)

      return response.data
    },
  })
}

// The API sorts the list (by category, then by name): ask for it again
export function useCreateSkill() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: SkillInput) =>
      apiRequest<DataResponse<Skill>>('/me/skills', {
        method: 'POST',
        body: JSON.stringify(input),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: skillsKey }),
  })
}

export function useUpdateSkill(id: number) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: SkillInput) =>
      apiRequest<DataResponse<Skill>>(`/me/skills/${id}`, {
        method: 'PUT',
        body: JSON.stringify(input),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: skillsKey }),
  })
}

export function useDeleteSkill() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) =>
      apiRequest<void>(`/me/skills/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: skillsKey }),
  })
}
