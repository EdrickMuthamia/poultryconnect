import { useEffect, useState } from 'react'
import { Search, MapPin, Heart, Phone, Bird, Star, Eye, ChevronLeft, ChevronRight, Lock, TrendingUp } from 'lucide-react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import api from '../../utils/api'
import { KENYA_COUNTIES, CHICKEN_TYPES, formatCurrency } from '../../utils/helpers'
import { useAuth } from '../../context/AuthContext'
import toast from 'react-hot-toast'

const CHICKEN_IMAGES = {
  Broiler: 'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?w=400&h=300&fit=crop',
  Kienyeji: 'https://images.unsplash.com/photo-1612170153139-6f881ff067e0?w=400&h=300&fit=crop',
}

export default function MarketplacePage() {
  const { user } = useAuth()
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [saved, setSaved] = useState(new Set())
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 })
  const [filters, setFilters] = useState({ search: '', chicken_type: '', county: '', min_price: '', max_price: '' })

  const setFilter = (f) => (e) => {
    setFilters(prev => ({ ...prev, [f]: e.target.value }))
    setPagination(prev => ({ ...prev, page: 1 }))
  }

  const load = async (page = 1) => {
    setLoading(true)
    try {
      const params = new URLSearchParams({ page, per_page: 12 })
      Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v) })
      const { data } = await api.get(`/listings?${params}`)
      setListings(data.listings || [])
      setPagination({ page: data.page, pages: data.pages, total: data.total })
      if (user) {
        const sRes = await api.get('/listings/saved')
        setSaved(new Set((sRes.data.saved || []).map(s => s.listing_id)))
      }
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  useEffect(() => { load(1) }, [filters])

  const goPage = (p) => { load(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }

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

  const handleContact = async (e, listing) => {
    if (!user) { e.preventDefault(); toast.error('Please login to contact farmers'); return }
    try { await api.post(`/listings/${listing.id}/view`) } catch {}
  }

  const featuredListings = listings.filter(l => l.is_featured)
  const regularListings = listings.filter(l => !l.is_featured)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />

      {/* Hero Banner */}
      <div className="marketplace-hero">
        <div className="marketplace-hero-bg" />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="marketplace-hero-content">
            <div className="hero-badge" style={{ marginBottom: '1rem' }}>
              🐔 Kenya's #1 Poultry Marketplace
            </div>
            <h1 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.75rem)', fontWeight: 800, marginBottom: '0.75rem', color: 'white' }}>
              Find Quality Chickens Near You
            </h1>
            <p style={{ opacity: 0.9, fontSize: '1.05rem', color: 'white', marginBottom: '1.5rem' }}>
              Connect directly with verified farmers across all 47 counties
            </p>
            <div className="marketplace-hero-stats">
              <div className="mh-stat"><span>{pagination.total}+</span> Active Listings</div>
              <div className="mh-stat"><span>47</span> Counties</div>
              <div className="mh-stat"><span>100%</span> Verified Farmers</div>
            </div>
          </div>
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
        <div style={{ marginBottom: '1.25rem', fontSize: '0.875rem', color: 'var(--gray-400)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          {loading ? 'Loading...' : (
            <>
              <TrendingUp size={14} />
              {pagination.total} listing{pagination.total !== 1 ? 's' : ''} found
              {pagination.pages > 1 && ` · Page ${pagination.page} of ${pagination.pages}`}
            </>
          )}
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
          <>
            {/* Featured Ads */}
            {featuredListings.length > 0 && (
              <div style={{ marginBottom: '2rem' }}>
                <div className="featured-section-label">
                  <Star size={14} fill="currentColor" /> Featured Listings
                </div>
                <div className="listing-grid">
                  {featuredListings.map(l => (
                    <ListingCard key={l.id} l={l} saved={saved} user={user} toggleSave={toggleSave} handleContact={handleContact} featured />
                  ))}
                </div>
              </div>
            )}

            {/* Regular Listings */}
            {regularListings.length > 0 && (
              <>
                {featuredListings.length > 0 && (
                  <div className="featured-section-label" style={{ color: 'var(--gray-400)', marginBottom: '1rem' }}>
                    All Listings
                  </div>
                )}
                <div className="listing-grid">
                  {regularListings.map(l => (
                    <ListingCard key={l.id} l={l} saved={saved} user={user} toggleSave={toggleSave} handleContact={handleContact} />
                  ))}
                </div>
              </>
            )}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="pagination">
                <button className="btn btn-ghost btn-sm" onClick={() => goPage(pagination.page - 1)} disabled={pagination.page <= 1}>
                  <ChevronLeft size={15} /> Prev
                </button>
                <div className="pagination-pages">
                  {Array.from({ length: pagination.pages }, (_, i) => i + 1).map(p => (
                    <button
                      key={p}
                      className={`pagination-page ${p === pagination.page ? 'active' : ''}`}
                      onClick={() => goPage(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => goPage(pagination.page + 1)} disabled={pagination.page >= pagination.pages}>
                  Next <ChevronRight size={15} />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <Footer />
    </div>
  )
}

function ListingCard({ l, saved, user, toggleSave, handleContact, featured }) {
  const fallbackImg = CHICKEN_IMAGES[l.chicken_type] || CHICKEN_IMAGES.Broiler

  return (
    <div className={`listing-card ${featured ? 'listing-card-featured' : ''}`}>
      {featured && (
        <div className="featured-badge">
          <Star size={11} fill="currentColor" /> Featured
        </div>
      )}
      <div className="listing-image">
        <img
          src={l.image_url || fallbackImg}
          alt={l.title}
          onError={e => { e.target.src = fallbackImg }}
        />
        <button
          className={`listing-save-btn ${saved.has(l.id) ? 'saved' : ''}`}
          onClick={() => toggleSave(l.id)}
          title={saved.has(l.id) ? 'Remove from saved' : 'Save listing'}
        >
          <Heart size={15} fill={saved.has(l.id) ? 'currentColor' : 'none'} />
        </button>
        {l.views > 0 && (
          <div className="listing-views">
            <Eye size={11} /> {l.views}
          </div>
        )}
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
        {user ? (
          <a href={`tel:${l.contact_phone}`} className="btn btn-primary btn-sm" onClick={(e) => handleContact(e, l)}>
            <Phone size={13} /> {l.contact_phone}
          </a>
        ) : (
          <button className="btn btn-ghost btn-sm" onClick={() => toast.error('Please login to contact farmers')}>
            <Lock size={13} /> Login to Contact
          </button>
        )}
      </div>
    </div>
  )
}
