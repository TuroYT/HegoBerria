'use client'

import React, { useState } from 'react'
import type { ArdoisesItem } from '@/types'

interface ArdoiseFormProps {
  ardoise?: ArdoisesItem | null
  onSuccess: () => void
  onCancel: () => void
}

const ArdoiseForm: React.FC<ArdoiseFormProps> = ({ ardoise, onSuccess, onCancel }) => {
  const [nom, setNom] = useState(ardoise?.nom || '')
  const [montant, setMontant] = useState(ardoise?.montant?.toString() || '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isEditing = !!ardoise

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!nom.trim() || !montant.trim()) {
      setError('Veuillez remplir tous les champs')
      return
    }

    const montantNumber = parseFloat(montant)
    if (isNaN(montantNumber)) {
      setError('Le montant doit être un nombre valide')
      return
    }

    setLoading(true)
    setError(null)

    try {
      if (isEditing) {
        const response = await fetch(`/api/ardoises/${ardoise.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nom: nom.trim(), montant: montantNumber })
        })
        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.error || 'Erreur lors de la modification')
        }
      } else {
        const response = await fetch('/api/ardoises', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nom: nom.trim(), montant: montantNumber })
        })
        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.error || 'Erreur lors de la création')
        }
      }

      onSuccess()
    } catch (err: any) {
      console.error('Erreur lors de la sauvegarde:', err)
      setError(err.message || 'Erreur lors de la sauvegarde. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!isEditing || !ardoise) return

    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette ardoise ?')) {
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/ardoises/${ardoise.id}`, {
        method: 'DELETE'
      })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erreur lors de la suppression')
      }

      onSuccess()
    } catch (err: any) {
      console.error('Erreur lors de la suppression:', err)
      setError(err.message || 'Erreur lors de la suppression. Veuillez réessayer.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          {isEditing ? 'Modifier l\'ardoise' : 'Nouvelle ardoise'}
        </h3>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="nom" className="block text-sm font-medium text-gray-700 mb-2">
              Nom
            </label>
            <input
              type="text"
              id="nom"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
              placeholder="Nom de l'ardoise"
              disabled={loading}
              required
            />
          </div>

          <div>
            <label htmlFor="montant" className="block text-sm font-medium text-gray-700 mb-2">
              Montant (&euro;)
            </label>
            <input
              type="number"
              id="montant"
              value={montant}
              onChange={(e) => setMontant(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
              placeholder="0.00"
              step="0.01"
              disabled={loading}
              required
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={loading}
            >
              Annuler
            </button>

            {isEditing && (
              <button
                type="button"
                onClick={handleDelete}
                className="px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                disabled={loading}
              >
                {loading ? '...' : 'Supprimer'}
              </button>
            )}

            <button
              type="submit"
              className="flex-1 px-4 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-lg hover:from-primary-600 hover:to-primary-700 transition-colors"
              disabled={loading}
            >
              {loading ? 'Sauvegarde...' : (isEditing ? 'Modifier' : 'Créer')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ArdoiseForm
