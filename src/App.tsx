import './index.css'
import { AuthProvider } from './hooks/useAuth'
import { KioskProvider } from './contexts/KioskContext'
import AppContent from './components/AppContent'

function App() {
  return (
    <KioskProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </KioskProvider>
  )
}

export default App
