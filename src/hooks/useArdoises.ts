import { useState, useEffect, useCallback } from 'react'
import supabase from '../utils/supabase'
import type { ArdoisesItem } from '../types'

interface UseArdoisesReturn {
  ardoisesItems: ArdoisesItem[]
  loading: boolean
  error: string | null
  refetch: () => Promise<void>
}

const CACHE_KEY = 'hegoberria-ardoises-cache-v1'

const readCache = (): ArdoisesItem[] | null => {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(CACHE_KEY)
    return raw ? JSON.parse(raw) as ArdoisesItem[] : null
  } catch {
    return null
  }
}

const persistCache = (items: ArdoisesItem[]) => {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(items))
  } catch {
    // Ignorer les erreurs de quota
  }
}

export const useArdoises = (): UseArdoisesReturn => {
  const [ardoisesItems, setArdoisesItems] = useState<ArdoisesItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const updateItems = useCallback((updater: (items: ArdoisesItem[]) => ArdoisesItem[]) => {
    setArdoisesItems(prev => {
      const next = updater(prev)
      persistCache(next)
      return next
    })
  }, [])

  const fetchArdoises = useCallback(async ({ silent } = { silent: false }) => {
    try {
      if (!silent) {
        setLoading(true)
      }
      setError(null)
      
      const { data, error: fetchError } = await supabase
        .from('Ardoises')
        .select('id, nom, montant')
        .order('nom')
      
      if (fetchError) throw fetchError
      
      const nextItems = data || []
      setArdoisesItems(nextItems)
      persistCache(nextItems)
    } catch {
      setError('Impossible de charger les ardoises. Vérifiez votre connexion internet.')
    } finally {
      if (!silent) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    const cached = readCache()
    if (cached && cached.length > 0) {
      setArdoisesItems(cached)
      setLoading(false)
    }

    // Charger les données initiales
    fetchArdoises({ silent: !!cached })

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
          switch (payload.eventType) {
            case 'INSERT':
              // Ajouter la nouvelle ardoise
              updateItems(prev => {
                const newArdoise = payload.new as ArdoisesItem
                if (prev.find(item => item.id === newArdoise.id)) {
                  return prev
                }
                return [...prev, newArdoise].sort((a, b) => a.nom.localeCompare(b.nom))
              })
              break
              
            case 'UPDATE':
              // Mettre à jour l'ardoise existante
              updateItems(prev => 
                prev.map(item => 
                  item.id === payload.old.id 
                    ? { ...item, ...(payload.new as ArdoisesItem) }
                    : item
                ).sort((a, b) => a.nom.localeCompare(b.nom))
              )
              break
              
            case 'DELETE':
              // Supprimer l'ardoise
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
  }, [fetchArdoises, updateItems])

  const refetch = useCallback(() => fetchArdoises(), [fetchArdoises])

  return {
    ardoisesItems,
    loading,
    error,
    refetch
  }
}