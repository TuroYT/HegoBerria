import React from 'react'

interface TabsProps {
  activeTab: 'carte' | 'ardoises' | 'profil'
  onTabChange: (tab: 'carte' | 'ardoises') => void
  showProfileTab?: boolean
}

const Tabs: React.FC<TabsProps> = ({ activeTab, onTabChange }) => {
  return (
    <div className="flex gap-4 p-1 bg-white rounded-xl shadow-lg border border-gray-100">
      <button 
        className={`
          flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-lg
          font-semibold text-base md:text-lg transition-all duration-300 ease-in-out
          ${activeTab === 'carte' 
            ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg transform scale-105' 
            : 'bg-transparent text-gray-600 hover:bg-orange-50 hover:text-primary-600'
          }
        `}
        onClick={() => onTabChange('carte')}
      >
        <span className="text-2xl">🍬</span>
        <span className="hidden sm:inline">Carte</span>
      </button>
      <button 
        className={`
          flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-lg
          font-semibold text-base md:text-lg transition-all duration-300 ease-in-out
          ${activeTab === 'ardoises' 
            ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg transform scale-105' 
            : 'bg-transparent text-gray-600 hover:bg-orange-50 hover:text-primary-600'
          }
        `}
        onClick={() => onTabChange('ardoises')}
      >
        <span className="text-2xl">📋</span>
        <span className="hidden sm:inline">Ardoises</span>
      </button>
      
    </div>
  )
}

export default Tabs