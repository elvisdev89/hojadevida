import { useMutation, useQuery } from '@tanstack/react-query'
import { apiDownload, apiRequest } from '../lib/api.ts'
import type { Cv, DataResponse } from '../types/api.ts'

// The sections do not invalidate ['cv'] when they change: with the default
// staleTime (0), opening the CV page always asks for it again
export function useCv() {
  return useQuery({
    queryKey: ['cv'],
    queryFn: async () => {
      const response = await apiRequest<DataResponse<Cv>>('/me/cv')

      return response.data
    },
  })
}

export function useDownloadCvPdf() {
  return useMutation({
    mutationFn: () => apiDownload('/me/cv/pdf', 'cv.pdf'),
  })
}
