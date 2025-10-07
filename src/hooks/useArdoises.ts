import { useState, useEffect, useCallback } from 'react'
import supabase from '../utils/supabase'
import type { ArdoisesItem } from '../types'

interface UseArdoisesReturn {
  ardoisesItems: ArdoisesItem[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export const useArdoises = (): UseArdoisesReturn => {
  const [ardoisesItems, setArdoisesItems] = useState<ArdoisesItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchArdoises = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const { data, error: fetchError } = await supabase
        .from('Ardoises')
        .select('*')
        .order('nom')
      
      if (fetchError) throw fetchError
      
      setArdoisesItems(data || [])
    } catch (err) {
      console.error('Erreur lors du chargement des ardoises:', err)
      setError('Impossible de charger les ardoises. Vérifiez votre connexion internet.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Charger les données initiales
    fetchArdoises()

    // S'abonner aux changements en temps réel
    const channel = supabase
      .channel('ardoises-realtime')
      .on(
        'postgres_changes',
        {
          event: '*', // Écouter tous les événements (INSERT, UPDATE, DELETE)
          schema: 'public',
          table: 'Ardoises'
        },
        (payload) => {
          console.log('🔄 Changement détecté dans Ardoises:', payload.eventType, payload)
          
          switch (payload.eventType) {
            case 'INSERT':
              // Ajouter la nouvelle ardoise
              setArdoisesItems(prev => {
                const newArdoise = payload.new as ArdoisesItem
                // Vérifier si l'ardoise n'existe pas déjà
                if (prev.find(item => item.id === newArdoise.id)) {
                  return prev
                }
                // Ajouter et trier par nom
                return [...prev, newArdoise].sort((a, b) => a.nom.localeCompare(b.nom))
              })
              break
              
            case 'UPDATE':
              // Mettre à jour l'ardoise existante
              setArdoisesItems(prev => 
                prev.map(item => 
                  item.id === payload.old.id 
                    ? { ...item, ...(payload.new as ArdoisesItem) }
                    : item
                ).sort((a, b) => a.nom.localeCompare(b.nom))
              )
              break
              
            case 'DELETE':
              // Supprimer l'ardoise
              setArdoisesItems(prev => 
                prev.filter(item => item.id !== payload.old.id)
              )
              break
          }
        }
      )
      .subscribe()

    // Nettoyage lors du démontage du composant
    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchArdoises])

  return {
    ardoisesItems,
    loading,
    error,
    refetch: fetchArdoises
  }
}