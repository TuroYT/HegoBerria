import { createContext, useContext, useMemo, useEffect } from 'react'
import type { ReactNode } from 'react'

interface KioskContextType {
  isKioskMode: boolean
}

const KioskContext = createContext<KioskContextType>({ isKioskMode: false })

// eslint-disable-next-line react-refresh/only-export-components
export const useKiosk = () => useContext(KioskContext)

export const KioskProvider = ({ children }: { children: ReactNode }) => {
  const isKioskMode = useMemo(() => {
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
