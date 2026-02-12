'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

export interface Ardoise {
  id: number
  nom: string
  montant: number
}

export function useArdoises() {
  const queryClient = useQueryClient()

  const { data: ardoisesItems = [], isLoading, error } = useQuery({
    queryKey: ['ardoises'],
    queryFn: async () => {
      const response = await fetch('/api/ardoises')
      if (!response.ok) throw new Error('Erreur de chargement')
      return response.json()
    },
    refetchInterval: 5000,
    staleTime: 3000
  })

  const createMutation = useMutation({
    mutationFn: async (data: { nom: string; montant: number }) => {
      const response = await fetch('/api/ardoises', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Erreur de création')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ardoises'] })
    }
  })

  const updateMutation = useMutation({
    mutationFn: async ({ id, nom, montant }: { id: number; nom: string; montant: number }) => {
      const response = await fetch(`/api/ardoises/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nom, montant })
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Erreur de modification')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ardoises'] })
    }
  })

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await fetch(`/api/ardoises/${id}`, {
        method: 'DELETE'
      })
      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Erreur de suppression')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ardoises'] })
    }
  })

  const refetch = () => {
    queryClient.invalidateQueries({ queryKey: ['ardoises'] })
  }

  return {
    ardoisesItems,
    loading: isLoading,
    error: error ? 'Erreur de chargement des ardoises' : null,
    refetch,
    createArdoise: createMutation.mutate,
    updateArdoise: updateMutation.mutate,
    deleteArdoise: deleteMutation.mutate,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending
  }
}
