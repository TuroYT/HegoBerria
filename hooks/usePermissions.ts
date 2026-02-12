'use client'

import { useSession } from 'next-auth/react'

export function usePermissions() {
  const { data: session, status } = useSession()

  return {
    canEditArdoises: session?.user?.canEditArdoises ?? false,
    isAdmin: session?.user?.isAdmin ?? false,
    loading: status === 'loading'
  }
}
