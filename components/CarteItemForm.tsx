'use client'

import React, { useState } from 'react'
import type { CarteItem } from '@/types'

interface CarteItemFormProps {
  item?: CarteItem | null
  categories: string[]
  onSuccess: () => void
  onCancel: () => void
}

const CarteItemForm: React.FC<CarteItemFormProps> = ({ item, categories, onSuccess, onCancel }) => {
  const [nom, setNom] = useState(item?.nom || '')
  const [prix, setPrix] = useState(item?.prix?.toString() || '')
  const [categorie, setCategorie] = useState(item?.categorie || '')
  const [newCategorie, setNewCategorie] = useState('')
  const [useNewCategorie, setUseNewCategorie] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const isEditing = !!item

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    const finalCategorie = useNewCategorie ? newCategorie.trim() : categorie
    if (!nom.trim() || !prix.trim() || !finalCategorie) {
      setError('Veuillez remplir tous les champs')
      return
    }

    const prixNumber = parseFloat(prix)
    if (isNaN(prixNumber)) {
      setError('Le prix doit être un nombre valide')
      return
    }

    setLoading(true)
    setError(null)

    try {
      if (isEditing) {
        const response = await fetch(`/api/carte/${item.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nom: nom.trim(), prix: prixNumber, categorie: finalCategorie })
        })
        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.error || 'Erreur lors de la modification')
        }
      } else {
        const response = await fetch('/api/carte', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ nom: nom.trim(), prix: prixNumber, categorie: finalCategorie })
        })
        if (!response.ok) {
          const data = await response.json()
          throw new Error(data.error || 'Erreur lors de la création')
        }
      }

      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la sauvegarde.')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!isEditing || !item) return
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet élément ?')) return

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/carte/${item.id}`, { method: 'DELETE' })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erreur lors de la suppression')
      }
      onSuccess()
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la suppression.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
        <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">
          {isEditing ? 'Modifier le plat' : 'Nouveau plat'}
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
              placeholder="Nom du plat"
              disabled={loading}
              required
            />
          </div>

          <div>
            <label htmlFor="prix" className="block text-sm font-medium text-gray-700 mb-2">
              Prix (&euro;)
            </label>
            <input
              type="number"
              id="prix"
              value={prix}
              onChange={(e) => setPrix(e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
              placeholder="0.00"
              step="0.01"
              disabled={loading}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Catégorie
            </label>
            {!useNewCategorie ? (
              <div className="space-y-2">
                <select
                  value={categorie}
                  onChange={(e) => setCategorie(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                  disabled={loading}
                >
                  <option value="">Sélectionner une catégorie</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => setUseNewCategorie(true)}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  + Nouvelle catégorie
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <input
                  type="text"
                  value={newCategorie}
                  onChange={(e) => setNewCategorie(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors"
                  placeholder="Nom de la nouvelle catégorie"
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => { setUseNewCategorie(false); setNewCategorie('') }}
                  className="text-sm text-gray-500 hover:text-gray-700 font-medium"
                >
                  Catégorie existante
                </button>
              </div>
            )}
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

export default CarteItemForm
