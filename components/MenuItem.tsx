'use client'

import React, { memo, useMemo } from 'react'
import { useKiosk } from '@/contexts/KioskContext'
import type { CarteItem } from '@/types'

interface MenuItemProps {
  item?: CarteItem
  nom: string
  price: number
  index: number
  canEdit?: boolean
  onEdit?: (item: CarteItem) => void
}

const MenuItem: React.FC<MenuItemProps> = ({ item, nom, price, index, canEdit = false, onEdit }) => {
  const { isKioskMode } = useKiosk()

  const formattedPrice = useMemo(() => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(price)
  }, [price])

  const animationStyle = useMemo(() => ({
    animationDelay: `${Math.min(index * 0.03, 0.5)}s`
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
      <div className="relative z-10 flex items-center justify-between gap-4">
        <h3
          className={`text-lg font-semibold text-gray-800 flex-1 ${
            isKioskMode ? '' : 'group-hover:text-primary-600 transition-colors'
          }`}
        >
          {nom}
        </h3>
        <div className="flex items-center gap-2">
          <div className="flex-shrink-0 bg-gradient-to-r from-primary-500 to-primary-600 text-white px-4 py-2 rounded-lg font-bold text-lg shadow-sm">
            {formattedPrice}
          </div>
          {canEdit && item && onEdit && (
            <button
              onClick={() => onEdit(item)}
              className="relative z-20 flex items-center justify-center w-10 h-10 bg-blue-500 text-white rounded-lg shadow-sm hover:bg-blue-600 transition-colors"
              title="Modifier ce plat"
            >
              <svg className="w-5 h-5 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
            </button>
          )}
        </div>
      </div>
      <div
        className={`absolute inset-0 bg-gradient-to-r from-primary-400/0 to-primary-500/0 rounded-xl -z-10 ${
          isKioskMode ? '' : 'group-hover:from-primary-400/5 group-hover:to-primary-500/5 transition-all duration-300'
        }`}
      ></div>
    </div>
  )
}

export default memo(MenuItem)
