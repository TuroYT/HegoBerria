'use client'

import React, { useState, useCallback } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

interface UserWithPermission {
  id: string
  name: string | null
  email: string | null
  image: string | null
  discordId: string | null
  discordUsername: string | null
  discordAvatar: string | null
  isAdmin: boolean
  permissions: {
    canEditArdoises: boolean
  } | null
}

const MembresSection: React.FC = () => {
  const queryClient = useQueryClient()
  const [search, setSearch] = useState('')

  const { data: users = [], isLoading, error } = useQuery<UserWithPermission[]>({
    queryKey: ['users'],
    queryFn: async () => {
      const response = await fetch('/api/permissions')
      if (!response.ok) throw new Error('Erreur de chargement')
      return response.json()
    },
    staleTime: 10000
  })

  const toggleMutation = useMutation({
    mutationFn: async ({ userId, canEditArdoises }: { userId: string; canEditArdoises: boolean }) => {
      const response = await fetch('/api/permissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, canEditArdoises })
      })
      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Erreur')
      }
      return response.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
    }
  })

  const handleToggle = useCallback((userId: string, currentValue: boolean) => {
    toggleMutation.mutate({ userId, canEditArdoises: !currentValue })
  }, [toggleMutation])

  const filteredUsers = users.filter((user: UserWithPermission) => {
    if (!search.trim()) return true
    const s = search.toLowerCase()
    return (
      (user.discordUsername?.toLowerCase().includes(s)) ||
      (user.name?.toLowerCase().includes(s)) ||
      (user.email?.toLowerCase().includes(s))
    )
  })

  if (isLoading) {
    return (
      <div className="animate-fade-in">
        <div className="flex items-center justify-center py-8">
          <div className="w-6 h-6 border-2 border-primary-300 border-t-primary-600 rounded-full animate-spin"></div>
          <span className="ml-2 text-gray-600">Chargement des membres...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <p className="text-red-600">Erreur de chargement des membres</p>
        </div>
      </div>
    )
  }

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <h2 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-primary-600 to-primary-500 bg-clip-text text-transparent">
          Gestion des membres
        </h2>
        <span className="text-sm text-gray-500">
          {users.length} membre{users.length > 1 ? 's' : ''} enregistré{users.length > 1 ? 's' : ''}
        </span>
      </div>

      {/* Search */}
      <div className="mb-6">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Rechercher un membre..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-colors bg-white/80 backdrop-blur-sm"
          />
        </div>
      </div>

      {/* Users list */}
      <div className="space-y-3">
        {filteredUsers.map((user: UserWithPermission) => {
          const canEdit = user.permissions?.canEditArdoises ?? false
          const displayName = user.discordUsername || user.name || user.email || 'Utilisateur inconnu'
          const avatarUrl = user.discordAvatar || user.image

          return (
            <div
              key={user.id}
              className="flex items-center justify-between gap-4 p-4 bg-white/80 backdrop-blur-sm rounded-xl border border-orange-100 hover:shadow-md transition-all duration-200"
            >
              <div className="flex items-center gap-3 min-w-0">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    className="w-10 h-10 rounded-full border-2 border-orange-100 flex-shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold flex-shrink-0">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-semibold text-gray-800 truncate">{displayName}</p>
                  {user.email && (
                    <p className="text-sm text-gray-500 truncate">{user.email}</p>
                  )}
                </div>
                {user.isAdmin && (
                  <span className="flex-shrink-0 px-2 py-0.5 bg-purple-100 text-purple-700 text-xs font-semibold rounded-full">
                    Admin
                  </span>
                )}
              </div>

              <button
                onClick={() => handleToggle(user.id, canEdit)}
                disabled={toggleMutation.isPending}
                className={`flex-shrink-0 relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
                  canEdit ? 'bg-primary-500' : 'bg-gray-300'
                } ${toggleMutation.isPending ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                title={canEdit ? 'Retirer la permission' : 'Donner la permission'}
              >
                <span
                  className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform duration-200 ${
                    canEdit ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          )
        })}

        {filteredUsers.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500">
              {search ? 'Aucun membre trouvé pour cette recherche' : 'Aucun membre enregistré'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default MembresSection
