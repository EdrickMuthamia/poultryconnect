import { useState } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, Building2, Layers, TrendingUp, Heart, ShoppingBag,
  DollarSign, Bell, LogOut, Menu, X, ChevronRight, Settings, User
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getInitials } from '../utils/helpers'

const navItems = [
  { section: 'Overview', links: [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', end: true },
  ]},
  { section: 'Farm Management', links: [
    { to: '/dashboard/farms', icon: Building2, label: 'My Farms' },
    { to: '/dashboard/batches', icon: Layers, label: 'Chicken Batches' },
    { to: '/dashboard/growth', icon: TrendingUp, label: 'Growth Tracking' },
    { to: '/dashboard/health', icon: Heart, label: 'Health & Feeding' },
  ]},
  { section: 'Business', links: [
    { to: '/dashboard/marketplace', icon: ShoppingBag, label: 'My Listings' },
    { to: '/dashboard/finances', icon: DollarSign, label: 'Finances' },
  ]},
  { section: 'Account', links: [
    { to: '/dashboard/notifications', icon: Bell, label: 'Notifications' },
    { to: '/profile', icon: User, label: 'Profile' },
    { to: '/settings', icon: Settings, label: 'Settings' },
  ]},
]

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <>
      <div className={`sidebar-overlay ${open ? 'open' : ''}`} onClick={onClose} />
      <aside className={`sidebar ${open ? 'open' : ''}`}>
        <div className="sidebar-logo">
          🐔 Poultry<span>Connect</span>
        </div>

        <nav className="sidebar-nav">
          {navItems.map(({ section, links }) => (
            <div key={section} className="sidebar-section">
              <div className="sidebar-section-label">{section}</div>
              {links.map(({ to, icon: Icon, label, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
                  onClick={onClose}
                >
                  <Icon size={16} />
                  {label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div className="navbar-avatar" style={{ width: 32, height: 32, fontSize: '0.75rem' }}>
              {getInitials(user?.full_name)}
            </div>
            <div>
              <div style={{ fontSize: '0.8rem', fontWeight: 600 }}>{user?.full_name}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--gray-400)' }}>{user?.role}</div>
            </div>
          </div>
          <button className="sidebar-link w-full" onClick={handleLogout} style={{ color: 'var(--red)' }}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>
    </>
  )
}
