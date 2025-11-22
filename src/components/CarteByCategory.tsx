import React, { useMemo, memo } from 'react'
import MenuItem from './MenuItem'
import type { CarteItem } from '../types'
import { useKiosk } from '../contexts/KioskContext'

interface CarteByCategoryProps {
  carteItems: CarteItem[]
}

const CarteByCategory: React.FC<CarteByCategoryProps> = ({ carteItems }) => {
  const { isKioskMode } = useKiosk()
  // Mémoriser le groupement et le tri pour éviter les re-calculs
  const { groupedByCategory, sortedCategories } = useMemo(() => {
    // Grouper les éléments par catégorie
    const grouped = carteItems.reduce((acc, item) => {
      const category = item.categorie || 'Autres'
      if (!acc[category]) {
        acc[category] = []
      }
      acc[category].push(item)
      return acc
    }, {} as { [category: string]: CarteItem[] })

    // Trier les catégories par ordre alphabétique
    const sorted = Object.keys(grouped).sort()

    return {
      groupedByCategory: grouped,
      sortedCategories: sorted
    }
  }, [carteItems])

  if (carteItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <div className="text-8xl mb-6 animate-bounce">🍽️</div>
        <p className="text-xl text-gray-500 text-center max-w-md">
          Aucun plat disponible pour le moment
        </p>
      </div>
    )
  }

  return (
    <div className={`space-y-12 ${isKioskMode ? 'kiosk-no-motion' : 'animate-fade-in'}`}>
      <h2 className={`text-3xl md:text-4xl font-bold text-center mb-8 ${
        isKioskMode ? 'text-primary-600' : 'bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text text-transparent'
      }`}>
        Notre Carte
      </h2>
      {sortedCategories.map((category, catIndex) => (
        <div 
          key={category} 
          className={`rounded-2xl p-6 md:p-8 ${
            isKioskMode
              ? 'bg-white kiosk-no-motion border-2 border-orange-200'
              : 'bg-white/50 backdrop-blur-sm shadow-lg border border-orange-100'
          }`}
          style={{ animationDelay: `${catIndex * 0.1}s` }}
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="h-1 w-12 bg-gradient-to-r from-primary-500 to-primary-600 rounded-full"></div>
            <h3 className="text-2xl md:text-3xl font-bold text-gray-800">
              {category}
            </h3>
            <div className="h-1 flex-1 bg-gradient-to-r from-primary-600 to-transparent rounded-full"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groupedByCategory[category].map((item, index) => (
              <MenuItem
                key={item.id}
                nom={item.nom}
                price={item.prix}
                index={index}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export default memo(CarteByCategory)