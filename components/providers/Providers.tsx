'use client'

import { SessionProvider } from 'next-auth/react'
import { QueryClientProvider } from './QueryClientProvider'
import { KioskProvider } from '@/contexts/KioskContext'
import { ReactNode } from 'react'

export function Providers({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <QueryClientProvider>
        <KioskProvider>
          {children}
        </KioskProvider>
      </QueryClientProvider>
    </SessionProvider>
  )
}
