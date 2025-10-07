import React, { useState, useEffect } from 'react'
import supabase from '../utils/supabase'

const RealtimeStatus: React.FC = () => {
  const [isConnected, setIsConnected] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)

  useEffect(() => {
    // Créer un canal de test pour vérifier la connexion
    const channel = supabase
      .channel('status-check')
      .on('presence', { event: 'sync' }, () => {
        setIsConnected(true)
        setLastUpdate(new Date())
      })
      .on('presence', { event: 'join' }, () => {
        setIsConnected(true)
      })
      .on('presence', { event: 'leave' }, () => {
        setIsConnected(false)
      })
      .subscribe((status) => {
        console.log('🔌 Statut Realtime:', status)
        setIsConnected(status === 'SUBSCRIBED')
        if (status === 'SUBSCRIBED') {
          setLastUpdate(new Date())
        }
      })

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  if (!isConnected && !lastUpdate) {
    return null // Ne rien afficher si pas encore initialisé
  }

  return (
    <div className={`
      fixed bottom-4 right-4 z-50 px-3 py-2 rounded-lg shadow-lg text-sm font-medium
      transition-all duration-300 ease-in-out
      ${isConnected 
        ? 'bg-green-500 text-white' 
        : 'bg-red-500 text-white animate-pulse'
      }
    `}>
      <div className="flex items-center gap-2">
        <div className={`
          w-2 h-2 rounded-full
          ${isConnected ? 'bg-green-200' : 'bg-red-200'}
        `}></div>
        <span>
          {isConnected ? 'Temps réel connecté' : 'Hors ligne'}
        </span>
        {lastUpdate && isConnected && (
          <span className="text-xs opacity-75">
            {lastUpdate.toLocaleTimeString()}
          </span>
        )}
      </div>
    </div>
  )
}

export default RealtimeStatus