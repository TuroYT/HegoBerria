import React, { useState, memo } from 'react'
import ArdoiseItem from './ArdoiseItem'
import ArdoiseForm from './ArdoiseForm'
import { usePermissions } from '../hooks/usePermissions'
import { useKiosk } from '../contexts/KioskContext'

import type { ArdoisesItem } from '../types'

interface ArdoisesSectionProps {
  ardoisesItems: ArdoisesItem[]
  onDataChange: () => void | Promise<void>
}

const ArdoisesSection: React.FC<ArdoisesSectionProps> = ({ ardoisesItems, onDataChange }) => {
  const { canEditArdoises: canEdit, loading: permissionsLoading } = usePermissions()
  const { isKioskMode } = useKiosk()
  const [showForm, setShowForm] = useState(false)
  const [editingArdoise, setEditingArdoise] = useState<ArdoisesItem | null>(null)



  const handleEdit = (ardoise: ArdoisesItem) => {
    console.log('handleEdit called with:', ardoise)
    setEditingArdoise(ardoise)
    setShowForm(true)
  }

  const handleAddNew = () => {
    setEditingArdoise(null)
    setShowForm(true)
  }

  const handleFormSuccess = () => {
    setShowForm(false)
    setEditingArdoise(null)
    void onDataChange() // Recharger les données
  }

  const handleFormCancel = () => {
    setShowForm(false)
    setEditingArdoise(null)
  }

  if (permissionsLoading) {
    return (
      <div className="animate-fade-in">
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-primary-300 border-t-primary-600 rounded-full animate-spin"></div>
          <span className="ml-2 text-gray-600">Vérification des permissions...</span>
        </div>
      </div>
    )
  }

  return (
  <div className={isKioskMode ? 'kiosk-no-motion' : 'animate-fade-in'}>
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text text-transparent">
          Ardoises
        </h2>
        {canEdit && !isKioskMode && (
          <button
            onClick={handleAddNew}
            className="
              flex items-center gap-2 px-6 py-3
              bg-gradient-to-r from-primary-500 to-primary-600
              text-white font-semibold rounded-xl shadow-lg
              hover:from-primary-600 hover:to-primary-700
              hover:shadow-xl transform hover:-translate-y-0.5
              transition-all duration-300
            "
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Ajouter une ardoise
          </button>
        )}
      </div>

      {ardoisesItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 px-4">
          <div className="text-8xl mb-6 animate-bounce">📋</div>
          <p className="text-xl text-gray-500 text-center max-w-md mb-6">
            Aucune ardoise pour le moment
          </p>
              {canEdit && !isKioskMode && (
            <button
              onClick={handleAddNew}
              className="
                flex items-center gap-2 px-6 py-3
                bg-gradient-to-r from-primary-500 to-primary-600
                text-white font-semibold rounded-xl shadow-lg
                hover:from-primary-600 hover:to-primary-700
                hover:shadow-xl transform hover:-translate-y-0.5
                transition-all duration-300
              "
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Créer la première ardoise
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ardoisesItems.map((ardoise, index) => (
            <ArdoiseItem
              key={ardoise.id}
              ardoise={ardoise}
              index={index}
              canEdit={canEdit}
              onEdit={handleEdit}
            />
          ))}
        </div>
      )}

      {showForm && !isKioskMode && (
        <ArdoiseForm
          ardoise={editingArdoise}
          onSuccess={handleFormSuccess}
          onCancel={handleFormCancel}
        />
      )}
    </div>
  )
}

export default memo(ArdoisesSection)