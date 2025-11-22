import React, { memo, useMemo } from 'react'
import { useKiosk } from '../contexts/KioskContext'

interface MenuItemProps {
  nom: string
  price: number
  index: number
}

const MenuItem: React.FC<MenuItemProps> = ({ nom, price, index }) => {
  const { isKioskMode } = useKiosk()
  // Mémoriser le prix formaté pour éviter les re-calculs
  const formattedPrice = useMemo(() => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(price)
  }, [price])

  // Mémoriser le style d'animation avec un délai réduit pour améliorer les performances
  const animationStyle = useMemo(() => ({
    animationDelay: `${Math.min(index * 0.03, 0.5)}s` // Maximum 0.5s de délai
  }), [index])

  const cardClasses = `group relative bg-white rounded-xl p-5 shadow-md animate-slide-up ${
    isKioskMode
      ? 'kiosk-no-motion kiosk-hover-silent border-2 border-orange-200'
      : 'border border-gray-100 hover:shadow-xl hover:border-primary-300 hover:-translate-y-1 transition-all duration-300 ease-in-out'
  }`

  return (
    <div 
      className={cardClasses}
      style={animationStyle}
    >
      <div className="flex items-center justify-between gap-4">
        <h3
          className={`text-lg font-semibold text-gray-800 ${
            isKioskMode ? '' : 'group-hover:text-primary-600 transition-colors'
          }`}
        >
          {nom}
        </h3>
        <div className="flex-shrink-0 bg-gradient-to-r from-primary-500 to-primary-600 text-white px-4 py-2 rounded-lg font-bold text-lg shadow-sm">
          {formattedPrice}
        </div>
      </div>
      <div
        className={`absolute inset-0 bg-gradient-to-r from-primary-400/0 to-primary-500/0 rounded-xl ${
          isKioskMode ? '' : 'group-hover:from-primary-400/5 group-hover:to-primary-500/5 transition-all duration-300'
        }`}
      ></div>
    </div>
  )
}

// Mémoriser le composant pour éviter les re-renders inutiles
export default memo(MenuItem)