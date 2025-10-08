import { useState, useEffect, useCallback } from 'react'
import supabase from '../utils/supabase'
import type { CarteItem } from '../types'

interface UseCarteReturn {
  carteItems: CarteItem[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

export const useCarte = (): UseCarteReturn => {
  const [carteItems, setCarteItems] = useState<CarteItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchCarte = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      
      const { data, error: fetchError } = await supabase
        .from('Carte')
        .select('*')
        .order('nom')
      
      if (fetchError) throw fetchError
      
      setCarteItems(data || [])
    } catch (err) {
      console.error('Erreur lors du chargement de la carte:', err)
      setError('Impossible de charger la carte. Vérifiez votre connexion internet.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    // Charger les données initiales
    fetchCarte()

    // S'abonner aux changements en temps réel
    const channel = supabase
      .channel('carte-realtime')
      .on(
        'postgres_changes',
        {
          event: '*', // Écouter tous les événements (INSERT, UPDATE, DELETE)
          schema: 'public',
          table: 'Carte'
        },
        (payload) => {
          console.log('Changement détecté dans Carte:', payload)
          
          switch (payload.eventType) {
            case 'INSERT':
              // Ajouter le nouvel élément
              setCarteItems(prev => {
                const newItem = payload.new as CarteItem
                // Vérifier si l'élément n'existe pas déjà
                if (prev.find(item => item.id === newItem.id)) {
                  return prev
                }
                // Ajouter et trier par nom une seule fois
                const newItems = [...prev, newItem]
                newItems.sort((a, b) => a.nom.localeCompare(b.nom))
                return newItems
              })
              break
              
            case 'UPDATE':
              // Mettre à jour l'élément existant
              setCarteItems(prev => {
                const updatedItems = prev.map(item => 
                  item.id === payload.old.id 
                    ? { ...item, ...(payload.new as CarteItem) }
                    : item
                )
                // Trier seulement si nécessaire (si le nom a changé)
                const oldItem = prev.find(item => item.id === payload.old.id)
                const newItem = payload.new as CarteItem
                if (oldItem && oldItem.nom !== newItem.nom) {
                  updatedItems.sort((a, b) => a.nom.localeCompare(b.nom))
                }
                return updatedItems
              })
              break
              
            case 'DELETE':
              // Supprimer l'élément
              setCarteItems(prev => 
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
  }, [fetchCarte])

  return {
    carteItems,
    loading,
    error,
    refetch: fetchCarte
  }
}