import { Link } from 'react-router-dom'
import {
  TrendingUp, ShoppingBag, Heart, DollarSign, BarChart2,
  Bell, CheckCircle, ArrowRight, Users, Layers, MapPin
} from 'lucide-react'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const features = [
  { icon: Layers, title: 'Batch Management', desc: 'Register and track multiple chicken batches with detailed records for broilers and kienyeji.' },
  { icon: TrendingUp, title: 'Growth Tracking', desc: 'Monitor weight, age, and growth progress. Know exactly when your chickens are approaching target weight.' },
  { icon: Heart, title: 'Health & Feeding', desc: 'Record vaccinations, medications, and daily feed consumption to keep your flock healthy.' },
  { icon: ShoppingBag, title: 'Marketplace', desc: 'Advertise your chickens to buyers across Kenya. Reach more customers with photo listings.' },
  { icon: DollarSign, title: 'Financial Tracking', desc: 'Track all expenses and revenue. See your profit or loss at a glance for every batch.' },
  { icon: Bell, title: 'Smart Reminders', desc: 'Get notified about upcoming vaccinations and when batches are approaching sale readiness.' },
]

const steps = [
  { n: '1', title: 'Create Your Account', desc: 'Register as a farmer or buyer in minutes. No technical knowledge required.' },
  { n: '2', title: 'Add Your Farm & Batches', desc: 'Register your farm, add chicken batches and start tracking growth from day one.' },
  { n: '3', title: 'Manage & Sell', desc: 'Monitor health, track finances, and advertise your chickens when they\'re ready.' },
]

export default function HomePage() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />

      {/* Hero */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-badge">
              🇰🇪 Built for Kenyan Farmers
            </div>
            <h1>
              Grow Better.<br />
              <span>Sell Smarter.</span>
            </h1>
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
            <div className="hero-stats">
              <div>
                <div className="hero-stat-value">500+</div>
                <div className="hero-stat-label">Active Farmers</div>
              </div>
              <div>
                <div className="hero-stat-value">47</div>
                <div className="hero-stat-label">Counties Covered</div>
              </div>
              <div>
                <div className="hero-stat-value">10K+</div>
                <div className="hero-stat-label">Chickens Tracked</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Everything You Need to Run a Successful Poultry Farm</h2>
            <p>From chick acquisition to sale — manage every aspect of your poultry business in one place.</p>
          </div>
          <div className="grid-3">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="feature-card">
                <div className="feature-icon"><Icon size={22} /></div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="section section-alt">
        <div className="container">
          <div className="section-header">
            <h2>How PoultryConnect Works</h2>
            <p>Get started in three simple steps.</p>
          </div>
          <div className="steps">
            {steps.map(({ n, title, desc }) => (
              <div key={n} className="step">
                <div className="step-number">{n}</div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chicken types */}
      <section className="section">
        <div className="container">
          <div className="section-header">
            <h2>Supports All Poultry Types</h2>
            <p>Whether you raise broilers for quick turnover or kienyeji for premium markets, we've got you covered.</p>
          </div>
          <div className="grid-2">
            <div className="card" style={{ overflow: 'hidden' }}>
              <div style={{ background: 'linear-gradient(135deg, #1a5c2a, #2d8a45)', padding: '2rem', color: 'white' }}>
                <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🐔</div>
                <h3 style={{ fontSize: '1.375rem', fontWeight: 800, marginBottom: '0.5rem' }}>Broiler Chickens</h3>
                <p style={{ opacity: 0.85, fontSize: '0.9rem' }}>Fast-growing breeds like Ross 308 and Cobb 500. Track rapid weight gain and optimize feed conversion.</p>
              </div>
              <div className="card-body">
                {['6-8 week growth cycle', 'Weight-based maturity tracking', 'Feed conversion monitoring', 'Quick market turnaround'].map(f => (
                  <div key={f} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.875rem' }}>
                    <CheckCircle size={15} color="var(--green-main)" /> {f}
                  </div>
                ))}
              </div>
            </div>
            <div className="card" style={{ overflow: 'hidden' }}>
              <div style={{ background: 'linear-gradient(135deg, #5d4037, #8d6e63)', padding: '2rem', color: 'white' }}>
                <div style={{ fontSize: '3rem', marginBottom: '0.5rem' }}>🐓</div>
                <h3 style={{ fontSize: '1.375rem', fontWeight: 800, marginBottom: '0.5rem' }}>Kienyeji Chickens</h3>
                <p style={{ opacity: 0.85, fontSize: '0.9rem' }}>Indigenous and improved breeds like KARI and Kenbro. Longer cycles with premium market value.</p>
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

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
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
      </section>

      <Footer />
    </div>
  )
}
