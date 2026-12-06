import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Building2, MapPin, Layers, Edit2, Trash2 } from 'lucide-react'
import api from '../../utils/api'
import Modal from '../../components/Modal'
import { KENYA_COUNTIES, CHICKEN_TYPES } from '../../utils/helpers'
import toast from 'react-hot-toast'

const emptyForm = { name: '', location: '', county: '', chicken_types: [], description: '' }

export default function FarmsPage() {
  const [farms, setFarms] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editFarm, setEditFarm] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    try {
      const { data } = await api.get('/farms')
      setFarms(data.farms || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openNew = () => { setEditFarm(null); setForm(emptyForm); setShowModal(true) }
  const openEdit = (farm) => {
    setEditFarm(farm)
    setForm({ name: farm.name, location: farm.location, county: farm.county, chicken_types: farm.chicken_types || [], description: farm.description || '' })
    setShowModal(true)
  }

  const toggleType = (type) => {
    setForm(f => ({
      ...f,
      chicken_types: f.chicken_types.includes(type)
        ? f.chicken_types.filter(t => t !== type)
        : [...f.chicken_types, type]
    }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      if (editFarm) {
        await api.put(`/farms/${editFarm.id}`, form)
        toast.success('Farm updated successfully')
      } else {
        await api.post('/farms', form)
        toast.success('Farm created successfully')
      }
      setShowModal(false)
      load()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save farm')
    } finally { setSaving(false) }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this farm? All associated data will be removed.')) return
    try {
      await api.delete(`/farms/${id}`)
      toast.success('Farm deleted')
      load()
    } catch { toast.error('Failed to delete farm') }
  }

  if (loading) return <div className="page-loader"><div className="spinner spinner-dark" /></div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Farms</h1>
          <p>Manage your poultry farms</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openNew}>
          <Plus size={15} /> Add Farm
        </button>
      </div>

      <div className="page-content">
        {farms.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <Building2 size={48} />
              <h3>No farms registered yet</h3>
              <p>Add your first farm to start managing your poultry operations</p>
              <button className="btn btn-primary mt-2" onClick={openNew}>
                <Plus size={15} /> Add Your First Farm
              </button>
            </div>
          </div>
        ) : (
          <div className="grid-3">
            {farms.map(farm => (
              <div key={farm.id} className="card">
                <div className="card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                    <div style={{ width: 44, height: 44, background: 'var(--green-pale)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--green-main)' }}>
                      <Building2 size={20} />
                    </div>
                    <div style={{ display: 'flex', gap: '0.375rem' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(farm)}><Edit2 size={13} /></button>
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--red)' }} onClick={() => handleDelete(farm.id)}><Trash2 size={13} /></button>
                    </div>
                  </div>
                  <h3 style={{ fontWeight: 700, marginBottom: '0.25rem' }}>{farm.name}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', color: 'var(--gray-400)', marginBottom: '0.75rem' }}>
                    <MapPin size={12} /> {farm.location}, {farm.county}
                  </div>
                  <div style={{ display: 'flex', gap: '0.375rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                    {(farm.chicken_types || []).map(t => (
                      <span key={t} className="badge badge-green">{t}</span>
                    ))}
                  </div>
                  {farm.description && (
                    <p style={{ fontSize: '0.8rem', color: 'var(--gray-600)', marginBottom: '1rem' }}>{farm.description}</p>
                  )}
                  <div style={{ display: 'flex', gap: '0.5rem', paddingTop: '0.75rem', borderTop: '1px solid var(--gray-200)', fontSize: '0.8rem', color: 'var(--gray-400)' }}>
                    <Layers size={13} />
                    <span>{farm.batch_count || 0} batches</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <Modal
          title={editFarm ? 'Edit Farm' : 'Add New Farm'}
          onClose={() => setShowModal(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? <><span className="spinner" /> Saving...</> : editFarm ? 'Update Farm' : 'Create Farm'}
              </button>
            </>
          }
        >
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Farm Name *</label>
              <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Kamau Poultry Farm" required />
            </div>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Location / Area *</label>
                <input className="form-input" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="e.g. Thika Road" required />
              </div>
              <div className="form-group">
                <label className="form-label">County *</label>
                <select className="form-input" value={form.county} onChange={e => setForm(f => ({ ...f, county: e.target.value }))} required>
                  <option value="">Select county</option>
                  {KENYA_COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Chicken Types</label>
              <div style={{ display: 'flex', gap: '0.75rem' }}>
                {CHICKEN_TYPES.map(type => (
                  <label key={type} style={{
                    flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    gap: '0.375rem', padding: '0.625rem', border: `2px solid ${form.chicken_types.includes(type) ? 'var(--green-main)' : 'var(--gray-200)'}`,
                    borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontSize: '0.875rem', fontWeight: 600,
                    background: form.chicken_types.includes(type) ? 'var(--green-pale)' : 'var(--white)',
                    color: form.chicken_types.includes(type) ? 'var(--green-dark)' : 'var(--charcoal-light)',
                  }}>
                    <input type="checkbox" checked={form.chicken_types.includes(type)} onChange={() => toggleType(type)} style={{ display: 'none' }} />
                    {type}
                  </label>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description (optional)</label>
              <textarea className="form-input" rows={3} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Brief description of your farm..." />
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
