'use client'

import React, { useMemo, memo, useState } from 'react'
import MenuItem from './MenuItem'
import CarteItemForm from './CarteItemForm'
import type { CarteItem } from '@/types'
import { useKiosk } from '@/contexts/KioskContext'
import { usePermissions } from '@/hooks/usePermissions'

interface CarteByCategoryProps {
  carteItems: CarteItem[]
  onDataChange?: () => void
}

const CarteByCategory: React.FC<CarteByCategoryProps> = ({ carteItems, onDataChange }) => {
  const { isKioskMode } = useKiosk()
  const { canEditArdoises: canEdit } = usePermissions()
  const [showForm, setShowForm] = useState(false)
  const [editingItem, setEditingItem] = useState<CarteItem | null>(null)

  const { groupedByCategory, sortedCategories, allCategories } = useMemo(() => {
    const grouped = carteItems.reduce((acc: { [category: string]: CarteItem[] }, item) => {
      const category = item.categorie || 'Autres'
      if (!acc[category]) {
        acc[category] = []
      }
      acc[category].push(item)
      return acc
    }, {})

    const sorted = Object.keys(grouped).sort()

    return {
      groupedByCategory: grouped,
      sortedCategories: sorted,
      allCategories: sorted
    }
  }, [carteItems])

  const handleEdit = (item: CarteItem) => {
    setEditingItem(item)
    setShowForm(true)
  }

  const handleAddNew = () => {
    setEditingItem(null)
    setShowForm(true)
  }

  const handleFormSuccess = () => {
    setShowForm(false)
    setEditingItem(null)
    onDataChange?.()
  }

  const handleFormCancel = () => {
    setShowForm(false)
    setEditingItem(null)
  }

  if (carteItems.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 px-4">
        <div className="text-8xl mb-6 animate-bounce">🍽️</div>
        <p className="text-xl text-gray-500 text-center max-w-md mb-6">
          Aucun plat disponible pour le moment
        </p>
        {canEdit && !isKioskMode && (
          <button
            onClick={handleAddNew}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-lg hover:from-primary-600 hover:to-primary-700 hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Ajouter un plat
          </button>
        )}
        {showForm && !isKioskMode && (
          <CarteItemForm
            item={editingItem}
            categories={allCategories}
            onSuccess={handleFormSuccess}
            onCancel={handleFormCancel}
          />
        )}
      </div>
    )
  }

  return (
    <div className={`space-y-12 ${isKioskMode ? 'kiosk-no-motion' : 'animate-fade-in'}`}>
      <div className="flex items-center justify-between mb-8">
        <h2 className={`text-3xl md:text-4xl font-bold ${
          isKioskMode ? 'text-primary-600' : 'bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text text-transparent'
        }`}>
          Notre Carte
        </h2>
        {canEdit && !isKioskMode && (
          <button
            onClick={handleAddNew}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white font-semibold rounded-xl shadow-lg hover:from-primary-600 hover:to-primary-700 hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-300"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Ajouter un plat
          </button>
        )}
      </div>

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
                item={item}
                nom={item.nom}
                price={item.prix}
                index={index}
                canEdit={canEdit && !isKioskMode}
                onEdit={handleEdit}
              />
            ))}
          </div>
        </div>
      ))}

      {showForm && !isKioskMode && (
        <CarteItemForm
          item={editingItem}
          categories={allCategories}
          onSuccess={handleFormSuccess}
          onCancel={handleFormCancel}
        />
      )}
    </div>
  )
}

export default memo(CarteByCategory)
