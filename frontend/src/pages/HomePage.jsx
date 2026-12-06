import { Link } from 'react-router-dom'
import {
  TrendingUp, ShoppingBag, Heart, DollarSign, BarChart2,
  Bell, CheckCircle, ArrowRight, MapPin, Star, Shield, Zap
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const features = [
  { icon: BarChart2, title: 'Batch Management', desc: 'Register and track multiple chicken batches with detailed records for broilers and kienyeji.', color: 'var(--blue)' },
  { icon: TrendingUp, title: 'Growth Tracking', desc: 'Monitor weight, age, and growth progress. Know exactly when your chickens are approaching target weight.', color: 'var(--green-main)' },
  { icon: Heart, title: 'Health & Feeding', desc: 'Record vaccinations, medications, and daily feed consumption to keep your flock healthy.', color: 'var(--red)' },
  { icon: ShoppingBag, title: 'Marketplace', desc: 'Advertise your chickens to buyers across Kenya. Reach more customers with photo listings.', color: 'var(--orange)' },
  { icon: DollarSign, title: 'Financial Tracking', desc: 'Track all expenses and revenue. See your profit or loss at a glance for every batch.', color: '#7c3aed' },
  { icon: Bell, title: 'Smart Reminders', desc: 'Get notified about upcoming vaccinations and when batches are approaching sale readiness.', color: '#0891b2' },
]

const steps = [
  { n: '1', title: 'Create Your Account', desc: 'Register as a farmer or buyer in minutes. No technical knowledge required.', img: 'https://images.unsplash.com/photo-1560493676-04071c5f467b?w=300&h=200&fit=crop' },
  { n: '2', title: 'Add Your Farm & Batches', desc: 'Register your farm, add chicken batches and start tracking growth from day one.', img: 'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?w=300&h=200&fit=crop' },
  { n: '3', title: 'Manage & Sell', desc: 'Monitor health, track finances, and advertise your chickens when they\'re ready.', img: 'https://images.unsplash.com/photo-1612170153139-6f881ff067e0?w=300&h=200&fit=crop' },
]

const testimonials = [
  { name: 'James Mwangi', county: 'Kiambu', text: 'PoultryConnect helped me sell 500 broilers in just 3 days. The marketplace is amazing!', rating: 5, avatar: 'JM' },
  { name: 'Grace Achieng', county: 'Kisumu', text: 'I can now track all my kienyeji batches and know exactly when they\'re ready for market.', rating: 5, avatar: 'GA' },
  { name: 'Peter Kamau', county: 'Nakuru', text: 'The financial tracking feature showed me I was losing money on feed. Now I\'m profitable!', rating: 5, avatar: 'PK' },
]

const stats = [
  { value: '500+', label: 'Active Farmers', icon: '👨‍🌾' },
  { value: '47', label: 'Counties Covered', icon: '🗺️' },
  { value: '10K+', label: 'Chickens Tracked', icon: '🐔' },
  { value: '98%', label: 'Satisfaction Rate', icon: '⭐' },
]

export default function HomePage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />

      {/* Hero */}
      <section className="hero hero-home">
        <div className="hero-home-bg" />
        <div className="container">
          <div className="hero-home-inner">
            <div className="hero-content">
              <div className="hero-badge">🇰🇪 Built for Kenyan Farmers</div>
              <h1>Grow Better.<br /><span>Sell Smarter.</span></h1>
              <p>
                PoultryConnect helps you manage your poultry farm from day one — track growth,
                monitor health, record expenses, and connect with buyers across Kenya.
              </p>
              <div className="hero-actions">
                <Link to="/register" className="btn btn-white btn-lg">
                  Start for Free <ArrowRight size={18} />
                </Link>
                <Link to="/marketplace" className="btn btn-outline-white btn-lg">
                  Browse Marketplace
                </Link>
              </div>
              <div className="hero-trust">
                <Shield size={14} /> <span>Free to use · No credit card required · Trusted by 500+ farmers</span>
              </div>
            </div>
            <div className="hero-image-grid">
              <div className="hero-img-main">
                <img src="https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?w=500&h=380&fit=crop" alt="Broiler chickens" />
              </div>
              <div className="hero-img-side">
                <img src="https://images.unsplash.com/photo-1612170153139-6f881ff067e0?w=240&h=180&fit=crop" alt="Kienyeji chickens" />
                <img src="https://images.unsplash.com/photo-1560493676-04071c5f467b?w=240&h=180&fit=crop" alt="Poultry farm" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <div className="stats-bar">
        <div className="container">
          <div className="stats-bar-inner">
            {stats.map(s => (
              <div key={s.label} className="stats-bar-item">
                <span className="stats-bar-icon">{s.icon}</span>
                <div>
                  <div className="stats-bar-value">{s.value}</div>
                  <div className="stats-bar-label">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Features */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Everything You Need to Run a Successful Poultry Farm</h2>
            <p>From chick acquisition to sale — manage every aspect of your poultry business in one place.</p>
          </div>
          <div className="grid-3">
            {features.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="feature-card">
                <div className="feature-icon" style={{ background: `${color}18`, color }}>
                  <Icon size={22} />
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Marketplace Preview */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <h2>🐔 Live Marketplace Listings</h2>
            <p>Browse fresh listings from farmers across Kenya — updated daily.</p>
          </div>
          <div className="marketplace-preview-grid">
            {[
              { title: 'Fresh Broilers - Kiambu', type: 'Broiler', breed: 'Ross 308', price: 650, qty: 200, county: 'Kiambu', img: 'https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?w=400&h=250&fit=crop', featured: true },
              { title: 'Kienyeji Chickens - Nakuru', type: 'Kienyeji', breed: 'KARI Improved', price: 900, qty: 80, county: 'Nakuru', img: 'https://images.unsplash.com/photo-1612170153139-6f881ff067e0?w=400&h=250&fit=crop', featured: false },
              { title: 'Broilers Ready - Nairobi', type: 'Broiler', breed: 'Cobb 500', price: 700, qty: 350, county: 'Nairobi', img: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=400&h=250&fit=crop', featured: false },
            ].map((item, i) => (
              <div key={i} className={`preview-listing-card ${item.featured ? 'listing-card-featured' : ''}`}>
                {item.featured && <div className="featured-badge"><Star size={11} fill="currentColor" /> Featured</div>}
                <div className="preview-listing-img">
                  <img src={item.img} alt={item.title} />
                </div>
                <div style={{ padding: '1rem' }}>
                  <div style={{ fontWeight: 700, marginBottom: '0.25rem' }}>{item.title}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--gray-400)', display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.5rem' }}>
                    <MapPin size={11} /> {item.county}
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
                    <span className="badge badge-blue">{item.type}</span>
                    <span className="badge badge-gray">{item.breed}</span>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--green-dark)' }}>KES {item.price}<span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--gray-400)' }}>/bird</span></div>
                    <span className="badge badge-green">{item.qty} birds</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ textAlign: 'center', marginTop: '2rem' }}>
            <Link to="/marketplace" className="btn btn-primary btn-lg">
              View All Listings <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>How PoultryConnect Works</h2>
            <p>Get started in three simple steps.</p>
          </div>
          <div className="steps-visual">
            {steps.map(({ n, title, desc, img }, i) => (
              <div key={n} className="step-visual">
                <div className="step-visual-img">
                  <img src={img} alt={title} />
                  <div className="step-number">{n}</div>
                </div>
                <h3>{title}</h3>
                <p>{desc}</p>
                {i < steps.length - 1 && <div className="step-arrow">→</div>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chicken types */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <h2>Supports All Poultry Types</h2>
            <p>Whether you raise broilers for quick turnover or kienyeji for premium markets, we've got you covered.</p>
          </div>
          <div className="grid-2">
            <div className="chicken-type-card broiler-card">
              <div className="chicken-type-img">
                <img src="https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?w=600&h=300&fit=crop" alt="Broiler chickens" />
                <div className="chicken-type-overlay">
                  <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🐔</div>
                  <h3>Broiler Chickens</h3>
                  <p>Fast-growing breeds like Ross 308 and Cobb 500. Track rapid weight gain and optimize feed conversion.</p>
                </div>
              </div>
              <div className="card-body">
                {['6-8 week growth cycle', 'Weight-based maturity tracking', 'Feed conversion monitoring', 'Quick market turnaround'].map(f => (
                  <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                    <CheckCircle size={15} color="var(--green-main)" /> {f}
                  </div>
                ))}
              </div>
            </div>
            <div className="chicken-type-card kienyeji-card">
              <div className="chicken-type-img">
                <img src="https://images.unsplash.com/photo-1612170153139-6f881ff067e0?w=600&h=300&fit=crop" alt="Kienyeji chickens" />
                <div className="chicken-type-overlay kienyeji-overlay">
                  <div style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>🐓</div>
                  <h3>Kienyeji Chickens</h3>
                  <p>Indigenous and improved breeds like KARI and Kenbro. Longer cycles with premium market value.</p>
                </div>
              </div>
              <div className="card-body">
                {['12-24 week growth cycle', 'Flexible maturity targets', 'Health record tracking', 'Premium market pricing'].map(f => (
                  <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                    <CheckCircle size={15} color="var(--green-main)" /> {f}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Trusted by Farmers Across Kenya</h2>
            <p>See what farmers are saying about PoultryConnect.</p>
          </div>
          <div className="grid-3">
            {testimonials.map(t => (
              <div key={t.name} className="testimonial-card">
                <div className="testimonial-stars">
                  {Array.from({ length: t.rating }).map((_, i) => (
                    <Star key={i} size={14} fill="var(--orange)" color="var(--orange)" />
                  ))}
                </div>
                <p className="testimonial-text">"{t.text}"</p>
                <div className="testimonial-author">
                  <div className="testimonial-avatar">{t.avatar}</div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.9rem' }}>{t.name}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>{t.county} County</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section cta-section-enhanced">
        <div className="cta-bg-img" />
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="cta-inner">
            <Zap size={40} color="#fbbf24" style={{ marginBottom: '1rem' }} />
            <h2>Ready to Transform Your Poultry Farm?</h2>
            <p>Join hundreds of Kenyan farmers already using PoultryConnect to grow better and sell smarter.</p>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-white btn-lg">
                Create Free Account <ArrowRight size={18} />
              </Link>
              <Link to="/marketplace" className="btn btn-outline-white btn-lg">
                <MapPin size={18} /> Browse Listings
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
