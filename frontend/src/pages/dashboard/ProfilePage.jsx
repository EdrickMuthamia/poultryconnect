import { useState } from 'react'
import { User, Save, AlertCircle } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../utils/api'
import { KENYA_COUNTIES } from '../../utils/helpers'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    county: user?.county || '',
    bio: user?.bio || '',
  })
  const [pwForm, setPwForm] = useState({ current_password: '', new_password: '', confirm_password: '' })
  const [saving, setSaving] = useState(false)
  const [savingPw, setSavingPw] = useState(false)

  const set = (f) => (e) => setForm(prev => ({ ...prev, [f]: e.target.value }))
  const setPw = (f) => (e) => setPwForm(prev => ({ ...prev, [f]: e.target.value }))

  const handleProfileSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { data } = await api.put('/auth/profile', form)
      updateUser(data.user)
      toast.success('Profile updated successfully')
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to update profile') }
    finally { setSaving(false) }
  }

  const handlePasswordSave = async (e) => {
    e.preventDefault()
    if (pwForm.new_password !== pwForm.confirm_password) { toast.error('Passwords do not match'); return }
    if (pwForm.new_password.length < 8) { toast.error('Password must be at least 8 characters'); return }
    setSavingPw(true)
    try {
      await api.put('/auth/password', { current_password: pwForm.current_password, new_password: pwForm.new_password })
      toast.success('Password changed successfully')
      setPwForm({ current_password: '', new_password: '', confirm_password: '' })
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to change password') }
    finally { setSavingPw(false) }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Profile</h1>
          <p>Manage your account information</p>
        </div>
      </div>

      <div className="page-content">
        <div style={{ maxWidth: 640 }}>
          {/* Avatar */}
          <div className="card mb-3">
            <div className="card-body" style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <div style={{
                width: 72, height: 72, borderRadius: '50%', background: 'var(--green-main)',
                color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.75rem', fontWeight: 800,
              }}>
                {user?.full_name?.charAt(0).toUpperCase()}
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.1rem' }}>{user?.full_name}</div>
                <div style={{ color: 'var(--gray-400)', fontSize: '0.875rem' }}>{user?.email}</div>
                <span className="badge badge-green mt-1" style={{ textTransform: 'capitalize' }}>{user?.role}</span>
              </div>
            </div>
          </div>

          {/* Profile Form */}
          <div className="card mb-3">
            <div className="card-header"><h3 style={{ fontWeight: 700 }}>Personal Information</h3></div>
            <div className="card-body">
              <form onSubmit={handleProfileSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input className="form-input" value={form.full_name} onChange={set('full_name')} required />
                </div>
                <div className="grid-2" style={{ gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input type="tel" className="form-input" value={form.phone} onChange={set('phone')} placeholder="0712 345 678" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">County</label>
                    <select className="form-input" value={form.county} onChange={set('county')}>
                      <option value="">Select county</option>
                      {KENYA_COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Bio (optional)</label>
                  <textarea className="form-input" rows={3} value={form.bio} onChange={set('bio')} placeholder="Tell buyers a bit about yourself and your farm..." />
                </div>
                <div>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? <><span className="spinner" /> Saving...</> : <><Save size={15} /> Save Changes</>}
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Password Form */}
          <div className="card">
            <div className="card-header"><h3 style={{ fontWeight: 700 }}>Change Password</h3></div>
            <div className="card-body">
              <form onSubmit={handlePasswordSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div className="form-group">
                  <label className="form-label">Current Password</label>
                  <input type="password" className="form-input" value={pwForm.current_password} onChange={setPw('current_password')} required />
                </div>
                <div className="form-group">
                  <label className="form-label">New Password</label>
                  <input type="password" className="form-input" value={pwForm.new_password} onChange={setPw('new_password')} placeholder="At least 8 characters" required />
                </div>
                <div className="form-group">
                  <label className="form-label">Confirm New Password</label>
                  <input type="password" className="form-input" value={pwForm.confirm_password} onChange={setPw('confirm_password')} required />
                </div>
                <div>
                  <button type="submit" className="btn btn-primary" disabled={savingPw}>
                    {savingPw ? <><span className="spinner" /> Updating...</> : 'Update Password'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
