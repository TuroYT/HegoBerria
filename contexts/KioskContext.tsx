'use client'

import { createContext, useContext, useMemo, useEffect } from 'react'
import type { ReactNode } from 'react'

interface KioskContextType {
  isKioskMode: boolean
}

const KioskContext = createContext<KioskContextType>({ isKioskMode: false })

export const useKiosk = () => useContext(KioskContext)

export const KioskProvider = ({ children }: { children: ReactNode }) => {
  const isKioskMode = useMemo(() => {
    if (typeof window === 'undefined') return false
    const params = new URLSearchParams(window.location.search)
    return params.get('kiosk') === 'true'
  }, [])

  useEffect(() => {
    if (!isKioskMode) return

    document.documentElement.classList.add('kiosk-mode')
    return () => {
      document.documentElement.classList.remove('kiosk-mode')
    }
  }, [isKioskMode])

  return (
    <KioskContext.Provider value={{ isKioskMode }}>
      {children}
    </KioskContext.Provider>
  )
}
