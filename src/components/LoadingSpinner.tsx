import React from 'react'

interface LoadingSpinnerProps {
  message?: string
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message = 'Chargement...' }) => {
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