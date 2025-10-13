import { useState } from 'react'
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