'use client'

import React from 'react'
import { useKiosk } from '@/contexts/KioskContext'

interface LoadingSpinnerProps {
  message?: string
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message = 'Chargement...' }) => {
  const { isKioskMode } = useKiosk()

  if (isKioskMode) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4 kiosk-no-motion kiosk-hover-silent">
        <div className="w-full max-w-sm h-2 rounded-full bg-orange-100 overflow-hidden mb-6">
          <div className="h-full w-2/3 bg-primary-500"></div>
        </div>
        <p className="text-lg text-gray-600 font-medium text-center">
          {message}
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      <div className="relative w-24 h-24 mb-8">
        <div className="absolute inset-0 border-8 border-primary-100 rounded-full"></div>
        <div className="absolute inset-0 border-8 border-transparent border-t-primary-500 rounded-full animate-spin"></div>
        <div className="absolute inset-2 border-8 border-transparent border-t-primary-400 rounded-full animate-spin" style={{ animationDuration: '1.5s' }}></div>
        <div className="absolute inset-4 border-8 border-transparent border-t-primary-300 rounded-full animate-spin" style={{ animationDuration: '2s' }}></div>
      </div>
      <p className="text-xl text-gray-600 font-medium animate-pulse">
        {message}
      </p>
    </div>
  )
}

export default LoadingSpinner
