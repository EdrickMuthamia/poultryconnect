import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, ShoppingBag, MapPin, Edit2, Trash2, Eye, EyeOff } from 'lucide-react'
import api from '../../utils/api'
import Modal from '../../components/Modal'
import { KENYA_COUNTIES, CHICKEN_TYPES, BROILER_BREEDS, KIENYEJI_BREEDS, formatCurrency } from '../../utils/helpers'
import toast from 'react-hot-toast'

const emptyForm = {
  batch_id: '', title: '', chicken_type: 'Broiler', breed: '', available_quantity: '',
  avg_weight: '', price_per_bird: '', county: '', location: '', description: '',
  contact_phone: '', contact_name: '',
}

export default function MyListingsPage() {
  const [listings, setListings] = useState([])
  const [batches, setBatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editListing, setEditListing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)

  const set = (f) => (e) => setForm(prev => ({ ...prev, [f]: e.target.value }))

  const load = async () => {
    try {
      const [lRes, bRes] = await Promise.all([api.get('/listings/my'), api.get('/batches')])
      setListings(lRes.data.listings || [])
      setBatches(bRes.data.batches || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openNew = () => { setEditListing(null); setForm(emptyForm); setShowModal(true) }
  const openEdit = (l) => { setEditListing(l); setForm({ ...l }); setShowModal(true) }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        ...form,
        available_quantity: Number(form.available_quantity),
        avg_weight: Number(form.avg_weight),
        price_per_bird: Number(form.price_per_bird),
      }
      if (editListing) {
        await api.put(`/listings/${editListing.id}`, payload)
        toast.success('Listing updated')
      } else {
        await api.post('/listings', payload)
        toast.success('Listing created! It will appear in the marketplace.')
      }
      setShowModal(false)
      load()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save listing') }
    finally { setSaving(false) }
  }

  const toggleActive = async (listing) => {
    try {
      await api.patch(`/listings/${listing.id}/toggle`)
      toast.success(listing.is_active ? 'Listing deactivated' : 'Listing activated')
      load()
    } catch { toast.error('Failed to update listing') }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this listing?')) return
    try {
      await api.delete(`/listings/${id}`)
      toast.success('Listing deleted')
      load()
    } catch { toast.error('Failed to delete') }
  }

  const breeds = form.chicken_type === 'Broiler' ? BROILER_BREEDS : KIENYEJI_BREEDS

  if (loading) return <div className="page-loader"><div className="spinner spinner-dark" /></div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>My Listings</h1>
          <p>Manage your marketplace advertisements</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link to="/marketplace" className="btn btn-ghost btn-sm">View Marketplace</Link>
          <button className="btn btn-primary btn-sm" onClick={openNew}><Plus size={15} /> New Listing</button>
        </div>
      </div>

      <div className="page-content">
        {listings.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <ShoppingBag size={48} />
              <h3>No listings yet</h3>
              <p>Create your first listing to advertise your chickens to buyers across Kenya</p>
              <button className="btn btn-primary mt-2" onClick={openNew}><Plus size={15} /> Create Listing</button>
            </div>
          </div>
        ) : (
          <div className="grid-3">
            {listings.map(l => (
              <div key={l.id} className="card">
                <div className="card-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <span className={`badge badge-${l.is_active ? 'green' : 'gray'}`}>
                      {l.is_active ? 'Active' : 'Inactive'}
                    </span>
                    <div style={{ display: 'flex', gap: '0.25rem' }}>
                      <button className="btn btn-ghost btn-sm" onClick={() => toggleActive(l)} title={l.is_active ? 'Deactivate' : 'Activate'}>
                        {l.is_active ? <EyeOff size={13} /> : <Eye size={13} />}
                      </button>
                      <button className="btn btn-ghost btn-sm" onClick={() => openEdit(l)}><Edit2 size={13} /></button>
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--red)' }} onClick={() => handleDelete(l.id)}><Trash2 size={13} /></button>
                    </div>
                  </div>
                  <h3 style={{ fontWeight: 700, marginBottom: '0.25rem' }}>{l.title}</h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.8rem', color: 'var(--gray-400)', marginBottom: '0.75rem' }}>
                    <MapPin size={12} /> {l.location}, {l.county}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
                    <span className="badge badge-blue">{l.chicken_type}</span>
                    <span className="badge badge-gray">{l.breed}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--green-dark)' }}>{formatCurrency(l.price_per_bird)}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>per bird</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700 }}>{l.available_quantity} birds</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{l.avg_weight} kg avg</div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {showModal && (
        <Modal title={editListing ? 'Edit Listing' : 'Create New Listing'} onClose={() => setShowModal(false)} size="lg"
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? <><span className="spinner" /> Saving...</> : editListing ? 'Update Listing' : 'Publish Listing'}
              </button>
            </>
          }
        >
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Listing Title *</label>
              <input className="form-input" value={form.title} onChange={set('title')} placeholder="e.g. Fresh Broilers Ready for Sale - Kiambu" required />
            </div>
            <div className="form-group">
              <label className="form-label">Link to Batch (optional)</label>
              <select className="form-input" value={form.batch_id} onChange={set('batch_id')}>
                <option value="">Not linked to a batch</option>
                {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Chicken Type *</label>
                <select className="form-input" value={form.chicken_type} onChange={set('chicken_type')}>
                  {CHICKEN_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Breed *</label>
                <select className="form-input" value={form.breed} onChange={set('breed')} required>
                  <option value="">Select breed</option>
                  {breeds.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
            </div>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Available Quantity *</label>
                <input type="number" className="form-input" value={form.available_quantity} onChange={set('available_quantity')} placeholder="e.g. 200" min="1" required />
              </div>
              <div className="form-group">
                <label className="form-label">Average Weight (kg) *</label>
                <input type="number" className="form-input" value={form.avg_weight} onChange={set('avg_weight')} placeholder="e.g. 2.2" step="0.1" min="0.1" required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Price per Bird (KES) *</label>
              <input type="number" className="form-input" value={form.price_per_bird} onChange={set('price_per_bird')} placeholder="e.g. 650" min="1" required />
            </div>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">County *</label>
                <select className="form-input" value={form.county} onChange={set('county')} required>
                  <option value="">Select county</option>
                  {KENYA_COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Specific Location *</label>
                <input className="form-input" value={form.location} onChange={set('location')} placeholder="e.g. Thika Town" required />
              </div>
            </div>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Contact Name *</label>
                <input className="form-input" value={form.contact_name} onChange={set('contact_name')} placeholder="Your name" required />
              </div>
              <div className="form-group">
                <label className="form-label">Contact Phone *</label>
                <input type="tel" className="form-input" value={form.contact_phone} onChange={set('contact_phone')} placeholder="0712 345 678" required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <textarea className="form-input" rows={3} value={form.description} onChange={set('description')} placeholder="Describe your chickens, feeding history, health status..." />
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
