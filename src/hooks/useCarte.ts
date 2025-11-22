import { useState, useEffect, useCallback } from 'react'
import supabase from '../utils/supabase'
import type { CarteItem } from '../types'

interface UseCarteReturn {
  carteItems: CarteItem[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

const CACHE_KEY = 'hegoberria-carte-cache-v1'

const readCache = (): CarteItem[] | null => {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(CACHE_KEY)
    return raw ? JSON.parse(raw) as CarteItem[] : null
  } catch {
    return null
  }
}

const persistCache = (items: CarteItem[]) => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(items))
  } catch {
    // Ignorer les erreurs de quota pour rester silencieux en kiosk
  }
}

export const useCarte = (): UseCarteReturn => {
  const [carteItems, setCarteItems] = useState<CarteItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const updateItems = useCallback((updater: (items: CarteItem[]) => CarteItem[]) => {
    setCarteItems(prev => {
      const next = updater(prev)
      persistCache(next)
      return next
    })
  }, [])

  const fetchCarte = useCallback(async ({ silent } = { silent: false }) => {
    try {
      if (!silent) {
        setLoading(true)
      }
      setError(null)
      
      const { data, error: fetchError } = await supabase
        .from('Carte')
        .select('id, nom, prix, categorie')
        .order('nom')
      
      if (fetchError) throw fetchError
      
      const nextItems = data || []
      setCarteItems(nextItems)
      persistCache(nextItems)
    } catch {
      setError('Impossible de charger la carte. Vérifiez votre connexion internet.')
    } finally {
      if (!silent) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    const cached = readCache()
    if (cached && cached.length > 0) {
      setCarteItems(cached)
      setLoading(false)
    }

    // Charger les données initiales
    fetchCarte({ silent: !!cached })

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
          switch (payload.eventType) {
            case 'INSERT':
              // Ajouter le nouvel élément
              updateItems(prev => {
                const newItem = payload.new as CarteItem
                if (prev.find(item => item.id === newItem.id)) {
                  return prev
                }
                const nextItems = [...prev, newItem]
                nextItems.sort((a, b) => a.nom.localeCompare(b.nom))
                return nextItems
              })
              break
              
            case 'UPDATE':
              // Mettre à jour l'élément existant
              updateItems(prev => {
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
              updateItems(prev => 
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
  }, [fetchCarte, updateItems])

  const refetch = useCallback(() => fetchCarte(), [fetchCarte])

  return {
    carteItems,
    loading,
    error,
    refetch
  }
}