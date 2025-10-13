import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../hooks/useAuthHook'
import { useCarte } from '../hooks/useCarte'
import { useArdoises } from '../hooks/useArdoises'
import Header from './Header'
import Footer from './Footer'
import Tabs from './Tabs'
import CarteByCategory from './CarteByCategory'
import ArdoisesSection from './ArdoisesSection'
import LoadingSpinner from './LoadingSpinner'
import ErrorMessage from './ErrorMessage'
import RealtimeStatus from './RealtimeStatus'
import { useKiosk } from '../contexts/KioskContext'

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'carte' | 'ardoises'>('carte')
  const { isKioskMode } = useKiosk()
  const scrollIntervalRef = useRef<NodeJS.Timeout | null>(null)
  
  const { user } = useAuth()
  
  // Utilisation des hooks avec realtime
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
  
  // Logique de loading et d'erreur combinée
  const loading = carteLoading || ardoisesLoading
  const error = carteError || ardoisesError
  const refetch = async () => {
    await Promise.all([refetchCarte(), refetchArdoises()])
  }

  // Mode Kiosk: Auto-scroll et changement automatique de tabs
  useEffect(() => {
    if (!isKioskMode || loading) return

    // Configuration des tabs avec temps personnalisables (en ms)
    const tabsConfig = [
      {
        tab: 'carte' as const,
        delayBeforeScroll: 3000,      // 3s avant de commencer à scroller
        scrollDuration: 30000,         // 30s de scroll
        delayBeforeNextTab: 5000       // 5s d'attente avant la prochaine tab
      },
      {
        tab: 'ardoises' as const,
        delayBeforeScroll: 2000,
        scrollDuration: 10000,
        delayBeforeNextTab: 2000
      }
    ]

    let currentTabIndex = tabsConfig.findIndex(config => config.tab === activeTab)
    if (currentTabIndex === -1) currentTabIndex = 0

    const currentConfig = tabsConfig[currentTabIndex]
    let scrollProgress = 0
    const scrollStep = 50 // Interval de scroll en ms

    // Fonction pour scroller automatiquement
    const autoScroll = () => {
      scrollProgress += scrollStep
      const progress = scrollProgress / currentConfig.scrollDuration
      
      // Calcul de la position de scroll (du haut vers le bas)
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      const targetScroll = maxScroll * progress
      
      window.scrollTo({
        top: targetScroll,
        behavior: 'smooth'
      })

      // Si on a atteint la durée de scroll
      if (scrollProgress >= currentConfig.scrollDuration) {
        clearInterval(scrollIntervalRef.current!)
        scrollProgress = 0
        
        // Attendre le délai en bas de la page avant de remonter et changer de tab
        setTimeout(() => {
          // Remonter en haut
          window.scrollTo({ top: 0, behavior: 'smooth' })
          
          // Attendre que le scroll vers le haut soit terminé avant de changer de tab
          setTimeout(() => {
            currentTabIndex++
            
            if (currentTabIndex >= tabsConfig.length) {
              // Toutes les tabs ont été vues, recharger la page
              window.location.reload()
            } else {
              // Passer à la tab suivante
              setActiveTab(tabsConfig[currentTabIndex].tab)
            }
          }, 500) // 500ms pour laisser le scroll vers le haut se terminer
        }, currentConfig.delayBeforeNextTab)
      }
    }

    // Démarrer le scroll automatique après le délai initial
    const initialTimeout = setTimeout(() => {
      scrollProgress = 0
      scrollIntervalRef.current = setInterval(autoScroll, scrollStep)
    }, currentConfig.delayBeforeScroll)

    // Nettoyage
    return () => {
      clearTimeout(initialTimeout)
      if (scrollIntervalRef.current) {
        clearInterval(scrollIntervalRef.current)
      }
    }
  }, [isKioskMode, activeTab, loading])

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-orange-50 via-white to-orange-50">
      <Header />

      {/* Main Content */}
      <main className={`flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 ${
        isKioskMode ? 'mt-24 lg:mt-28' : ''
      }`}>
        <Tabs 
          activeTab={activeTab} 
          onTabChange={setActiveTab} 
          showProfileTab={!!user}
        />

        <div className="mt-8">
          {loading ? (
            <LoadingSpinner message="Chargement du menu..." />
          ) : error ? (
            <ErrorMessage message={error} onRetry={refetch} />
          ) : (
            <>
              {activeTab === 'carte' && (
                <CarteByCategory carteItems={carteItems} />
              )}

              {activeTab === 'ardoises' && (
                <ArdoisesSection
                  ardoisesItems={ardoisesItems}
                  onDataChange={refetchArdoises}
                />
              )}

            </>
          )}
        </div>
      </main>

      <Footer />
      <RealtimeStatus />
    </div>
  )
}

export default AppContent