import { useState, useEffect } from 'react'
import supabase from '../utils/supabase'
import { useAuth } from '../hooks/useAuthHook'
import Header from './Header'
import Footer from './Footer'
import Tabs from './Tabs'
import CarteByCategory from './CarteByCategory'
import ArdoisesSection from './ArdoisesSection'
import LoadingSpinner from './LoadingSpinner'
import ErrorMessage from './ErrorMessage'
import type { CarteItem, ArdoisesItem } from '../types'

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'carte' | 'ardoises'>('carte')
  const [carteItems, setCarteItems] = useState<CarteItem[]>([])
  const [ardoisesItems, setArdoisesItems] = useState<ArdoisesItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  
  const { user } = useAuth()

  const fetchData = async () => {
    try {
      setLoading(true)
      setError(null)
      
      // Charger la carte
      const { data: carteData, error: carteError } = await supabase
        .from('Carte')
        .select('*')
        .order('nom')
      
      if (carteError) throw carteError
      
      // Charger les ardoises
      const { data: ardoisesData, error: ardoisesError } = await supabase
        .from('Ardoises')
        .select('*')
        .order('nom')
      
      if (ardoisesError) throw ardoisesError
      
      setCarteItems(carteData || [])
      setArdoisesItems(ardoisesData || [])
    } catch (err) {
      console.error('Erreur lors du chargement des données:', err)
      setError('Impossible de charger les données. Vérifiez votre connexion internet.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-orange-50 via-white to-orange-50">
      <Header />

      {/* Main Content */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <Tabs 
          activeTab={activeTab} 
          onTabChange={setActiveTab} 
          showProfileTab={!!user}
        />

        <div className="mt-8">
          {loading ? (
            <LoadingSpinner message="Chargement du menu..." />
          ) : error ? (
            <ErrorMessage message={error} onRetry={fetchData} />
          ) : (
            <>
              {activeTab === 'carte' && (
                <CarteByCategory carteItems={carteItems} />
              )}

              {activeTab === 'ardoises' && (
                <ArdoisesSection
                  ardoisesItems={ardoisesItems}
                  onDataChange={fetchData}
                />
              )}

            </>
          )}
        </div>
      </main>

      <Footer />
    </div>
  )
}

export default AppContent