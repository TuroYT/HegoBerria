import React from 'react'

interface MenuItemProps {
  nom: string
  price: number
  index: number
}

const MenuItem: React.FC<MenuItemProps> = ({ nom, price, index }) => {
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR'
    }).format(price)
  }

  return (
    <div 
      className="
        group relative bg-white rounded-xl p-5 shadow-md border border-gray-100
        hover:shadow-xl hover:border-primary-300 hover:-translate-y-1
        transition-all duration-300 ease-in-out animate-slide-up
      "
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      <div className="flex items-center justify-between gap-4">
        <h3 className="text-lg font-semibold text-gray-800 group-hover:text-primary-600 transition-colors">
          {nom}
        </h3>
        <div className="flex-shrink-0 bg-gradient-to-r from-primary-500 to-primary-600 text-white px-4 py-2 rounded-lg font-bold text-lg shadow-sm">
          {formatPrice(price)}
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-r from-primary-400/0 to-primary-500/0 group-hover:from-primary-400/5 group-hover:to-primary-500/5 rounded-xl transition-all duration-300"></div>
    </div>
  )
}

export default MenuItem