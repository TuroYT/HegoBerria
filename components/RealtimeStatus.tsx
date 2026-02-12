'use client'

import React from 'react'
import { useIsFetching } from '@tanstack/react-query'

const RealtimeStatus: React.FC = () => {
  const isFetching = useIsFetching()

  return (
    <div className={`
      fixed bottom-4 right-4 z-50 px-3 py-2 rounded-lg shadow-lg text-sm font-medium
      transition-all duration-300 ease-in-out
      bg-green-500 text-white
    `}>
      <div className="flex items-center gap-2">
        <div className={`
          w-2 h-2 rounded-full bg-green-200
          ${isFetching ? 'animate-pulse' : ''}
        `}></div>
        <span>
          {isFetching ? 'Mise à jour...' : 'Connecté'}
        </span>
      </div>
    </div>
  )
}

export default RealtimeStatus
