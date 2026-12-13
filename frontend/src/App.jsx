import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import AuthProvider from './AuthProvider'
import { useAuth } from './auth-context'
import Navbar from './components/Navbar'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import Events from './pages/Events'
import MyBookings from './pages/MyBookings'
import AdminPanel from './pages/AdminPanel'

function ProtectedLayout() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  return (
    <div className="min-h-screen bg-gray-50 text-gray-900">
      <Navbar />
      <main className="max-w-6xl mx-auto p-6">
        <Outlet />
      </main>
    </div>
  )
}

function AdminOnly() {
  const { user } = useAuth()
  return user.role === 'ADMIN' ? <Outlet /> : <Navigate to="/" replace />
}

function App() {


  return (
    <>
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />
          <Route element={<ProtectedLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="events" element={<Events />} />
            <Route path="bookings" element={<MyBookings />} />
            <Route element={<AdminOnly/>}>
              <Route path="admin" element={<AdminPanel />} />
            </Route> 
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
    </>
  )
}

export default App
