import { createContext, useContext, useMemo } from 'react'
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

  return (
    <KioskContext.Provider value={{ isKioskMode }}>
      {children}
    </KioskContext.Provider>
  )
}
