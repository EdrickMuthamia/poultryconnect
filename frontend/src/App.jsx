import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import DashboardLayout from './components/DashboardLayout'

import HomePage from './pages/HomePage'
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import MarketplacePage from './pages/marketplace/MarketplacePage'

import DashboardPage from './pages/dashboard/DashboardPage'
import FarmsPage from './pages/dashboard/FarmsPage'
import BatchesPage from './pages/dashboard/BatchesPage'
import BatchDetailPage from './pages/dashboard/BatchDetailPage'
import HealthPage from './pages/dashboard/HealthPage'
import FinancesPage from './pages/dashboard/FinancesPage'
import MyListingsPage from './pages/dashboard/MyListingsPage'
import GrowthTrackingPage from './pages/dashboard/GrowthTrackingPage'
import ProfilePage from './pages/dashboard/ProfilePage'

import './index.css'
import './styles/layout.css'
import './styles/components.css'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: { fontSize: '0.875rem', borderRadius: '8px' },
            success: { iconTheme: { primary: 'var(--green-main)', secondary: 'white' } },
          }}
        />
        <Routes>
          {/* Public */}
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/marketplace" element={<MarketplacePage />} />

          {/* Protected Dashboard */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route index element={<DashboardPage />} />
            <Route path="farms" element={<FarmsPage />} />
            <Route path="batches" element={<BatchesPage />} />
            <Route path="batches/:id" element={<BatchDetailPage />} />
            <Route path="growth" element={<GrowthTrackingPage />} />
            <Route path="health" element={<HealthPage />} />
            <Route path="finances" element={<FinancesPage />} />
            <Route path="marketplace" element={<MyListingsPage />} />
          </Route>

          {/* Profile inside dashboard layout */}
          <Route path="/profile" element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }>
            <Route index element={<ProfilePage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
