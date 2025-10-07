import React from 'react'

interface ErrorMessageProps {
  message: string
  onRetry?: () => void
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, onRetry }) => {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 max-w-2xl mx-auto">
      <div className="bg-red-50 border-4 border-red-200 rounded-full w-32 h-32 flex items-center justify-center mb-8 animate-bounce">
        <span className="text-6xl">⚠️</span>
      </div>
      <h3 className="text-2xl md:text-3xl font-bold text-gray-800 mb-4 text-center">
        Oups, une erreur s'est produite
      </h3>
      <p className="text-lg text-gray-600 mb-8 text-center max-w-md">
        {message}
      </p>
      {onRetry && (
        <button 
          className="
            group flex items-center gap-3 px-8 py-4 
            bg-gradient-to-r from-primary-500 to-primary-600 
            text-white font-semibold rounded-xl shadow-lg
            hover:shadow-xl hover:from-primary-600 hover:to-primary-700
            transform hover:-translate-y-1 transition-all duration-300
            focus:outline-none focus:ring-4 focus:ring-primary-300
          "
          onClick={onRetry}
        >
          <span className="text-2xl group-hover:rotate-180 transition-transform duration-500">🔄</span>
          <span>Réessayer</span>
        </button>
      )}
    </div>
  )
}

export default ErrorMessage