import React, { memo, useMemo } from 'react'
import type { ArdoisesItem } from '../types'
import { useKiosk } from '../contexts/KioskContext'

interface ArdoiseItemProps {
  ardoise: ArdoisesItem
  index: number
  canEdit: boolean
  onEdit: (ardoise: ArdoisesItem) => void
}

const ArdoiseItem: React.FC<ArdoiseItemProps> = ({ ardoise, index, canEdit, onEdit }) => {
  const { isKioskMode } = useKiosk()
  const formattedPrice = useMemo(() => (
    new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(ardoise.montant)
  ), [ardoise.montant])

  const cardClasses = `group relative bg-white rounded-xl p-5 shadow-md animate-slide-up ${
    isKioskMode
      ? 'kiosk-no-motion kiosk-hover-silent border-2 border-orange-200'
      : 'border border-gray-100 hover:shadow-xl hover:border-primary-300 hover:-translate-y-1 transition-all duration-300 ease-in-out'
  }`

  return (
    <div 
      className={cardClasses}
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      {/* Overlay de fond derrière le contenu */}
      <div
        className={`absolute inset-0 bg-gradient-to-r from-primary-400/0 to-primary-500/0 rounded-xl -z-10 ${
          isKioskMode ? '' : 'group-hover:from-primary-400/5 group-hover:to-primary-500/5 transition-all duration-300'
        }`}
      ></div>
      
      <div className="relative z-10 flex items-center justify-between gap-4">
        <h3
          className={`text-lg font-semibold text-gray-800 flex-1 ${
            isKioskMode ? '' : 'group-hover:text-primary-600 transition-colors'
          }`}
        >
          {ardoise.nom}
        </h3>
        <div className="flex items-center gap-2">
          <div className="flex-shrink-0 bg-gradient-to-r from-primary-500 to-primary-600 text-white px-4 py-2 rounded-lg font-bold text-lg shadow-sm">
            {formattedPrice}
          </div>
          {canEdit && (
            <button
              onClick={() => onEdit(ardoise)}
              className={`
                relative z-20 flex items-center justify-center w-10 h-10 
                bg-blue-500 text-white rounded-lg shadow-sm
                opacity-100 cursor-pointer
                ${isKioskMode ? '' : 'hover:bg-blue-600 transition-colors'}
              `}
              title="Modifier cette ardoise"
            >
              <svg className="w-5 h-5 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

export default memo(ArdoiseItem)