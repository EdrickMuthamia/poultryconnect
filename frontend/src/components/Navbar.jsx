import { useState, useRef, useEffect } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import { Menu, X, ChevronDown, LayoutDashboard, LogOut, User, Settings } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getInitials } from '../utils/helpers'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo">
          🐔 Poultry<span>Connect</span>
        </Link>

        <ul className="navbar-links">
          <li><NavLink to="/">Home</NavLink></li>
          <li><NavLink to="/marketplace">Marketplace</NavLink></li>
          {user && <li><NavLink to="/dashboard">Dashboard</NavLink></li>}
        </ul>

        <div className="navbar-actions">
          {user ? (
            <div className="user-dropdown-wrapper" ref={dropdownRef}>
              <div className="navbar-avatar" onClick={() => setDropdownOpen(v => !v)}>
                {getInitials(user.full_name)}
              </div>
              {dropdownOpen && (
                <div className="user-dropdown">
                  <div className="user-dropdown-header">
                    <p>{user.full_name}</p>
                    <span>{user.email}</span>
                  </div>
                  <Link to="/dashboard" onClick={() => setDropdownOpen(false)}>
                    <LayoutDashboard size={15} /> Dashboard
                  </Link>
                  <Link to="/profile" onClick={() => setDropdownOpen(false)}>
                    <User size={15} /> Profile
                  </Link>
                  <Link to="/settings" onClick={() => setDropdownOpen(false)}>
                    <Settings size={15} /> Settings
                  </Link>
                  <button className="logout-btn" onClick={handleLogout}>
                    <LogOut size={15} /> Logout
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Login</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          )}
          <button className="navbar-menu-btn" onClick={() => setMobileOpen(v => !v)}>
            {mobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      <div className={`mobile-menu ${mobileOpen ? 'open' : ''}`}>
        <NavLink to="/" onClick={() => setMobileOpen(false)}>Home</NavLink>
        <NavLink to="/marketplace" onClick={() => setMobileOpen(false)}>Marketplace</NavLink>
        {user ? (
          <>
            <NavLink to="/dashboard" onClick={() => setMobileOpen(false)}>Dashboard</NavLink>
            <NavLink to="/profile" onClick={() => setMobileOpen(false)}>Profile</NavLink>
            <button onClick={handleLogout} style={{ textAlign: 'left', background: 'none', border: 'none', padding: '0.625rem 0.875rem', color: 'var(--red)', fontWeight: 500, cursor: 'pointer' }}>
              Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login" onClick={() => setMobileOpen(false)}>Login</NavLink>
            <NavLink to="/register" onClick={() => setMobileOpen(false)}>Get Started</NavLink>
          </>
        )}
      </div>
    </nav>
  )
}
