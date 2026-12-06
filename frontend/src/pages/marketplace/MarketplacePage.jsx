import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, MapPin, Filter, Heart, Phone, ChevronDown, Bird } from 'lucide-react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import api from '../../utils/api'
import { KENYA_COUNTIES, CHICKEN_TYPES, formatCurrency } from '../../utils/helpers'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

export default function MarketplacePage() {
  const { user } = useAuth()
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [saved, setSaved] = useState(new Set())
  const [filters, setFilters] = useState({ search: '', chicken_type: '', county: '', min_price: '', max_price: '' })

  const setFilter = (f) => (e) => setFilters(prev => ({ ...prev, [f]: e.target.value }))

  const load = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v) })
      const { data } = await api.get(`/listings?${params}`)
      setListings(data.listings || [])
      if (user) {
        const sRes = await api.get('/listings/saved')
        setSaved(new Set((sRes.data.saved || []).map(s => s.listing_id)))
      }
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [filters])

  const toggleSave = async (listingId) => {
    if (!user) { toast.error('Please login to save listings'); return }
    try {
      if (saved.has(listingId)) {
        await api.delete(`/listings/${listingId}/save`)
        setSaved(prev => { const s = new Set(prev); s.delete(listingId); return s })
        toast.success('Removed from saved')
      } else {
        await api.post(`/listings/${listingId}/save`)
        setSaved(prev => new Set([...prev, listingId]))
        toast.success('Listing saved!')
      }
    } catch { toast.error('Failed to update saved listings') }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />

      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, var(--green-dark), var(--green-main))', color: 'white', padding: '2.5rem 0' }}>
        <div className="container">
          <h1 style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', fontWeight: 800, marginBottom: '0.5rem' }}>
            🐔 Chicken Marketplace
          </h1>
          <p style={{ opacity: 0.85 }}>Find quality chickens from verified farmers across Kenya</p>
        </div>
      </div>

      <div className="container" style={{ padding: '2rem 1.5rem', flex: 1 }}>
        {/* Filters */}
        <div className="marketplace-filters">
          <div className="form-group" style={{ flex: 2, minWidth: 200 }}>
            <label className="form-label">Search</label>
            <div style={{ position: 'relative' }}>
              <Search size={15} style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} />
              <input className="form-input" style={{ paddingLeft: '2.25rem' }} placeholder="Search listings..." value={filters.search} onChange={setFilter('search')} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Type</label>
            <select className="form-input" value={filters.chicken_type} onChange={setFilter('chicken_type')}>
              <option value="">All Types</option>
              {CHICKEN_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">County</label>
            <select className="form-input" value={filters.county} onChange={setFilter('county')}>
              <option value="">All Counties</option>
              {KENYA_COUNTIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Min Price (KES)</label>
            <input type="number" className="form-input" placeholder="0" value={filters.min_price} onChange={setFilter('min_price')} min="0" />
          </div>
          <div className="form-group">
            <label className="form-label">Max Price (KES)</label>
            <input type="number" className="form-input" placeholder="Any" value={filters.max_price} onChange={setFilter('max_price')} min="0" />
          </div>
          <button className="btn btn-ghost btn-sm" onClick={() => setFilters({ search: '', chicken_type: '', county: '', min_price: '', max_price: '' })}>
            Clear
          </button>
        </div>

        {/* Results count */}
        <div style={{ marginBottom: '1rem', fontSize: '0.875rem', color: 'var(--gray-400)' }}>
          {loading ? 'Loading...' : `${listings.length} listing${listings.length !== 1 ? 's' : ''} found`}
        </div>

        {loading ? (
          <div className="page-loader"><div className="spinner spinner-dark" /></div>
        ) : listings.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <Bird size={48} />
              <h3>No listings found</h3>
              <p>Try adjusting your filters or check back later</p>
            </div>
          </div>
        ) : (
          <div className="listing-grid">
            {listings.map(l => (
              <div key={l.id} className="listing-card">
                <div className="listing-image">
                  {l.image_url ? (
                    <img src={l.image_url} alt={l.title} />
                  ) : (
                    <div className="listing-image-placeholder">
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '3rem' }}>{l.chicken_type === 'Broiler' ? '🐔' : '🐓'}</div>
                        <div style={{ fontSize: '0.75rem', marginTop: '0.25rem' }}>No photo</div>
                      </div>
                    </div>
                  )}
                  <button
                    className={`listing-save-btn ${saved.has(l.id) ? 'saved' : ''}`}
                    onClick={() => toggleSave(l.id)}
                    title={saved.has(l.id) ? 'Remove from saved' : 'Save listing'}
                  >
                    <Heart size={15} fill={saved.has(l.id) ? 'currentColor' : 'none'} />
                  </button>
                </div>
                <div className="listing-body">
                  <div className="listing-title">{l.title}</div>
                  <div className="listing-location">
                    <MapPin size={11} /> {l.location}, {l.county}
                  </div>
                  <div className="listing-meta">
                    <span className="badge badge-blue">{l.chicken_type}</span>
                    <span className="badge badge-gray">{l.breed}</span>
                    <span className="badge badge-green">{l.available_quantity} birds</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                    <div>
                      <div className="listing-price">
                        {formatCurrency(l.price_per_bird)} <span>/ bird</span>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>Avg {l.avg_weight} kg</div>
                    </div>
                  </div>
                </div>
                <div className="listing-footer">
                  <div style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>
                    By {l.contact_name}
                  </div>
                  <a
                    href={`tel:${l.contact_phone}`}
                    className="btn btn-primary btn-sm"
                    onClick={(e) => { if (!user) { e.preventDefault(); toast.error('Please login to contact farmers') } }}
                  >
                    <Phone size={13} /> Contact
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}
