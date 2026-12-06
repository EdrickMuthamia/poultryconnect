import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    full_name: '', email: '', phone: '', password: '', confirm_password: '',
    role: 'farmer', county: '',
  })
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }))

  const validate = () => {
    if (form.password.length < 8) return 'Password must be at least 8 characters.'
    if (form.password !== form.confirm_password) return 'Passwords do not match.'
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const err = validate()
    if (err) { setError(err); return }
    setLoading(true)
    try {
      const { confirm_password, ...payload } = form
      await register(payload)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const pwStrength = form.password.length === 0 ? 0
    : form.password.length < 6 ? 1
    : form.password.length < 8 ? 2
    : /[A-Z]/.test(form.password) && /[0-9]/.test(form.password) ? 4 : 3

  const strengthColors = ['', '#d32f2f', '#f57c00', '#fbc02d', '#2d8a45']
  const strengthLabels = ['', 'Too short', 'Weak', 'Fair', 'Strong']

  return (
    <div className="auth-page" style={{ paddingTop: '3rem', paddingBottom: '3rem' }}>
      <div className="auth-card" style={{ maxWidth: '520px' }}>
        <div className="auth-logo">
          <h1>🐔 Poultry<span>Connect</span></h1>
          <p>Grow Better. Sell Smarter.</p>
        </div>

        <h2 className="auth-title">Create your account</h2>
        <p className="auth-subtitle">Join hundreds of Kenyan farmers on PoultryConnect</p>

        {error && (
          <div className="alert alert-error mb-3">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input type="text" className="form-input" placeholder="John Kamau" value={form.full_name} onChange={set('full_name')} required />
          </div>

          <div className="grid-2" style={{ gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-input" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
            </div>
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input type="tel" className="form-input" placeholder="0712 345 678" value={form.phone} onChange={set('phone')} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">I am a</label>
            <div style={{ display: 'flex', gap: '0.75rem' }}>
              {[['farmer', '🌾 Farmer'], ['buyer', '🛒 Buyer'], ['both', '🌾🛒 Both']].map(([val, label]) => (
                <label key={val} style={{
                  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  gap: '0.375rem', padding: '0.625rem', border: `2px solid ${form.role === val ? 'var(--green-main)' : 'var(--gray-200)'}`,
                  borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600,
                  background: form.role === val ? 'var(--green-pale)' : 'var(--white)',
                  color: form.role === val ? 'var(--green-dark)' : 'var(--charcoal-light)',
                  transition: 'all 0.2s',
                }}>
                  <input type="radio" name="role" value={val} checked={form.role === val} onChange={set('role')} style={{ display: 'none' }} />
                  {label}
                </label>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="password-input-wrapper">
              <input
                type={showPw ? 'text' : 'password'}
                className="form-input"
                placeholder="At least 8 characters"
                value={form.password}
                onChange={set('password')}
                required
              />
              <button type="button" className="password-toggle" onClick={() => setShowPw(v => !v)}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {form.password && (
              <div style={{ marginTop: '0.375rem' }}>
                <div style={{ height: 4, background: 'var(--gray-200)', borderRadius: 999, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${pwStrength * 25}%`, background: strengthColors[pwStrength], transition: 'all 0.3s', borderRadius: 999 }} />
                </div>
                <span style={{ fontSize: '0.75rem', color: strengthColors[pwStrength] }}>{strengthLabels[pwStrength]}</span>
              </div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password</label>
            <input
              type="password"
              className={`form-input ${form.confirm_password && form.password !== form.confirm_password ? 'error' : ''}`}
              placeholder="Repeat your password"
              value={form.confirm_password}
              onChange={set('confirm_password')}
              required
            />
            {form.confirm_password && form.password === form.confirm_password && (
              <span style={{ fontSize: '0.75rem', color: 'var(--green-main)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                <CheckCircle size={12} /> Passwords match
              </span>
            )}
          </div>

          <button type="submit" className="btn btn-primary w-full btn-lg" disabled={loading}>
            {loading ? <><span className="spinner" /> Creating account...</> : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  )
}
