import { useState, useEffect, useCallback } from 'react'
import supabase from '../utils/supabase'
import { useAuth } from './useAuthHook'

interface PermissionsContextType {
  canEditArdoises: boolean
  loading: boolean
  checkPermissions: () => Promise<void>
}

export const usePermissions = (): PermissionsContextType => {
  const { user } = useAuth()
  const [canEditArdoises, setCanEditArdoises] = useState(false)
  const [loading, setLoading] = useState(true)

  const checkPermissions = useCallback(async () => {
    if (!user) {
      setCanEditArdoises(false)
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      
      const { data, error } = await supabase
        .from('Permissions')
        .select('CanEditArdoises')
        .eq('userId', user.id)
        .single()

      if (error) {
        // Si l'utilisateur n'a pas de permissions, on considère qu'il ne peut pas éditer
        console.log('Aucune permission trouvée pour cet utilisateur', data, error)
        setCanEditArdoises(false)
      } else {
        setCanEditArdoises(data.CanEditArdoises || false)
      }
    } catch (err) {
      console.error('Erreur lors de la vérification des permissions:', err)
      setCanEditArdoises(false)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    checkPermissions()
  }, [checkPermissions])

  return {
    canEditArdoises,
    loading,
    checkPermissions
  }
}