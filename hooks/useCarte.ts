'use client'

import { useQuery, useQueryClient } from '@tanstack/react-query'

export interface MenuItem {
  id: number
  nom: string
  prix: number
  categorie: string
}

export function useCarte() {
  const queryClient = useQueryClient()

  const { data: carteItems = [], isLoading, error } = useQuery({
    queryKey: ['carte'],
    queryFn: async () => {
      const response = await fetch('/api/carte')
      if (!response.ok) throw new Error('Erreur de chargement')
      return response.json()
    },
    refetchInterval: 5000,
    staleTime: 3000
  })

  const refetch = () => {
    queryClient.invalidateQueries({ queryKey: ['carte'] })
  }

  return {
    carteItems,
    loading: isLoading,
    error: error ? 'Erreur de chargement de la carte' : null,
    refetch
  }
}
