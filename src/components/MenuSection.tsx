import React, { memo, useCallback } from 'react'
import MenuItem from './MenuItem'
import type { CarteItem, ArdoisesItem } from '../types'

interface MenuSectionProps {
  title: string
  items: CarteItem[] | ArdoisesItem[]
  emptyMessage: string
}

const MenuSection: React.FC<MenuSectionProps> = ({ title, items, emptyMessage }) => {
  // Mémoriser la fonction getPrice pour éviter les re-créations
  const getPrice = useCallback((item: CarteItem | ArdoisesItem): number => {
    return 'prix' in item ? item.prix : item.montant
  }, [])

  return (
    <div className="animate-fade-in">
      <h2 className="text-3xl md:text-4xl font-bold mb-8 text-center bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text text-transparent">
        {title}
      </h2>
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-4">
            <div className="text-8xl mb-6 animate-bounce">🍬</div>
          <p className="text-xl text-gray-500 text-center max-w-md">
            {emptyMessage}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item, index) => (
            <MenuItem
              key={item.id}
              nom={item.nom}
              price={getPrice(item)}
              index={index}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default memo(MenuSection)