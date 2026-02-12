'use client'

import React from 'react'
import { useKiosk } from '@/contexts/KioskContext'

export type TabName = 'carte' | 'ardoises' | 'membres'

interface TabsProps {
  activeTab: TabName
  onTabChange: (tab: TabName) => void
  showMembresTab?: boolean
}

const Tabs: React.FC<TabsProps> = ({ activeTab, onTabChange, showMembresTab = false }) => {
  const { isKioskMode } = useKiosk()

  const baseButton = `flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-lg font-semibold text-base md:text-lg ${
    isKioskMode ? 'kiosk-no-motion kiosk-hover-silent' : 'transition-all duration-300 ease-in-out'
  }`

  const activeClasses = isKioskMode
    ? 'bg-primary-500 text-white'
    : 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-lg transform scale-105'

  const inactiveClasses = isKioskMode
    ? 'text-gray-600'
    : 'bg-transparent text-gray-600 hover:bg-orange-50 hover:text-primary-600'

  return (
    <div className={`flex gap-4 p-1 rounded-xl border border-gray-100 ${
      isKioskMode ? 'bg-white kiosk-no-motion' : 'bg-white shadow-lg'
    }`}>
      <button
        className={`${baseButton} ${activeTab === 'carte' ? activeClasses : inactiveClasses}`}
        onClick={() => onTabChange('carte')}
      >
        <span className="text-2xl">🍬</span>
        <span className="hidden sm:inline">Carte</span>
      </button>
      <button
        className={`${baseButton} ${activeTab === 'ardoises' ? activeClasses : inactiveClasses}`}
        onClick={() => onTabChange('ardoises')}
      >
        <span className="text-2xl">📋</span>
        <span className="hidden sm:inline">Ardoises</span>
      </button>
      {showMembresTab && !isKioskMode && (
        <button
          className={`${baseButton} ${activeTab === 'membres' ? activeClasses : inactiveClasses}`}
          onClick={() => onTabChange('membres')}
        >
          <span className="text-2xl">👥</span>
          <span className="hidden sm:inline">Membres</span>
        </button>
      )}
    </div>
  )
}

export default Tabs
