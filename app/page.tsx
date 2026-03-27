'use client'

import { useState, useEffect, useRef, lazy, Suspense, useMemo, useCallback } from 'react'
import { useCarte } from '@/hooks/useCarte'
import { useArdoises } from '@/hooks/useArdoises'
import { usePermissions } from '@/hooks/usePermissions'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import Tabs from '@/components/Tabs'
import type { TabName } from '@/components/Tabs'
import LoadingSpinner from '@/components/LoadingSpinner'
import ErrorMessage from '@/components/ErrorMessage'
import RealtimeStatus from '@/components/RealtimeStatus'
import { useKiosk } from '@/contexts/KioskContext'

const CarteByCategory = lazy(() => import('@/components/CarteByCategory'))
const ArdoisesSection = lazy(() => import('@/components/ArdoisesSection'))
const MembresSection = lazy(() => import('@/components/MembresSection'))

interface SectionSkeletonProps {
  label: string
}

const SectionSkeleton = ({ label }: SectionSkeletonProps) => (
  <div className="kiosk-no-motion rounded-2xl border border-orange-100 bg-white/60 p-6 shadow-sm">
    <div className="h-6 w-32 rounded-full bg-orange-100 mb-4" aria-hidden></div>
    <div className="space-y-3">
      {[...Array(3)].map((_, idx) => (
        <div key={`${label}-skeleton-${idx}`} className="h-4 w-full rounded-full bg-orange-50"></div>
      ))}
    </div>
  </div>
)

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabName>('carte')
  const { isKioskMode } = useKiosk()
  const scrollStarterRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const tabTransitionRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const scrollAnimationRef = useRef<number | null>(null)

  const { canEditArdoises } = usePermissions()

  const {
    carteItems,
    loading: carteLoading,
    error: carteError,
    refetch: refetchCarte
  } = useCarte()

  const {
    ardoisesItems,
    loading: ardoisesLoading,
    error: ardoisesError,
    refetch: refetchArdoises
  } = useArdoises()

  const loading = carteLoading || ardoisesLoading
  const error = carteError || ardoisesError

  const tabsConfig = useMemo(() => ([
    {
      tab: 'carte' as TabName,
      delayBeforeScroll: 2500,
      scrollDuration: 24000,
      delayBeforeNextTab: 3500
    },
    {
      tab: 'ardoises' as TabName,
      delayBeforeScroll: 2000,
      scrollDuration: 12000,
      delayBeforeNextTab: 2500
    }
  ]), [])

  const clearAutomationTimers = useCallback(() => {
    if (scrollStarterRef.current) {
      clearTimeout(scrollStarterRef.current)
      scrollStarterRef.current = null
    }
    if (tabTransitionRef.current) {
      clearTimeout(tabTransitionRef.current)
      tabTransitionRef.current = null
    }
    if (scrollAnimationRef.current) {
      cancelAnimationFrame(scrollAnimationRef.current)
      scrollAnimationRef.current = null
    }
  }, [])

  const refetch = useCallback(async () => {
    await Promise.all([refetchCarte(), refetchArdoises()])
  }, [refetchArdoises, refetchCarte])

  useEffect(() => {
    if (!isKioskMode || loading) {
      clearAutomationTimers()
      return () => {
        clearAutomationTimers()
      }
    }

    const currentConfig = tabsConfig.find(config => config.tab === activeTab) ?? tabsConfig[0]

    const scheduleNextTab = () => {
      tabTransitionRef.current = setTimeout(() => {
        window.scrollTo({ top: 0 })
        const currentIndex = tabsConfig.findIndex(config => config.tab === currentConfig.tab)
        const nextIndex = (currentIndex + 1) % tabsConfig.length
        const nextTab = tabsConfig[nextIndex]?.tab ?? tabsConfig[0].tab

        if (nextIndex === 0) {
          void refetch()
        }

        setActiveTab(nextTab)
      }, currentConfig.delayBeforeNextTab)
    }

    const startScrolling = () => {
      const doc = document.documentElement
      const maxScroll = Math.max(doc.scrollHeight - window.innerHeight, 0)

      if (maxScroll === 0) {
        scheduleNextTab()
        return
      }

      const start = performance.now()
      const initialScroll = window.scrollY

      const step = (now: number) => {
        const elapsed = now - start
        const progress = Math.min(elapsed / currentConfig.scrollDuration, 1)
        const target = initialScroll + (maxScroll - initialScroll) * progress

        window.scrollTo({ top: target })

        if (progress < 1) {
          scrollAnimationRef.current = requestAnimationFrame(step)
        } else {
          scheduleNextTab()
        }
      }

      scrollAnimationRef.current = requestAnimationFrame(step)
    }

    scrollStarterRef.current = setTimeout(startScrolling, currentConfig.delayBeforeScroll)

    return () => {
      clearAutomationTimers()
    }
  }, [activeTab, clearAutomationTimers, isKioskMode, loading, refetch, tabsConfig])

  return (
    <div className={`min-h-screen flex flex-col ${
      isKioskMode
        ? 'bg-white kiosk-hover-silent kiosk-no-motion'
        : 'bg-gradient-to-br from-orange-50 via-white to-orange-50'
    }`}>
      <Header />

      {/* Main Content */}
      <main className={`flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 ${
        isKioskMode ? 'mt-24 lg:mt-28' : ''
      }`}>
        <Tabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          showMembresTab={canEditArdoises}
        />

        <div className="mt-8">
          {activeTab === 'membres' ? (
            <Suspense fallback={<SectionSkeleton label="Membres" />}>
              <MembresSection />
            </Suspense>
          ) : loading ? (
            <LoadingSpinner message="Chargement du menu..." />
          ) : error ? (
            <ErrorMessage message={error} onRetry={refetch} />
          ) : (
            <>
              {activeTab === 'carte' && (
                <Suspense fallback={<SectionSkeleton label="Carte" />}>
                  <CarteByCategory carteItems={carteItems} onDataChange={refetchCarte} />
                </Suspense>
              )}

              {activeTab === 'ardoises' && (
                <Suspense fallback={<SectionSkeleton label="Ardoises" />}>
                  <ArdoisesSection
                    ardoisesItems={ardoisesItems}
                    onDataChange={refetchArdoises}
                  />
                </Suspense>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
      {!isKioskMode && <RealtimeStatus />}
    </div>
  )
}
