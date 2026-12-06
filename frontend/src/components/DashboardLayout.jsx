import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { Menu } from 'lucide-react'
import Sidebar from './Sidebar'
import { useAuth } from '../context/AuthContext'

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user } = useAuth()

  return (
    <div className="app-layout">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-content">
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '1rem',
          padding: '0.875rem 1.25rem',
          borderBottom: '1px solid var(--gray-200)',
          background: 'var(--white)',
          position: 'sticky',
          top: 0,
          zIndex: 30,
        }}>
          <button
            onClick={() => setSidebarOpen(true)}
            style={{ background: 'none', border: 'none', display: 'flex', cursor: 'pointer', color: 'var(--charcoal)' }}
            className="hide-desktop"
          >
            <Menu size={22} />
          </button>
          <span style={{ fontSize: '0.875rem', color: 'var(--gray-400)' }}>
            Welcome back, <strong style={{ color: 'var(--charcoal)' }}>{user?.full_name?.split(' ')[0]}</strong>
          </span>
        </div>
        <Outlet />
      </div>
    </div>
  )
}
