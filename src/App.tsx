import './index.css'
import { AuthProvider } from './hooks/useAuth'
import AppContent from './components/AppContent'

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
