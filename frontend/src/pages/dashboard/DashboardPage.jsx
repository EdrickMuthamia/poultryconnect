import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Layers, TrendingUp, AlertTriangle, DollarSign,
  Bell, ShoppingBag, Building2, ArrowRight, Plus, CheckCircle
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import api from '../../utils/api'
import { formatCurrency, formatDate, calcAge, getBatchStatus, BATCH_STATUSES, getGrowthProgress } from '../../utils/helpers'

export default function DashboardPage() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [recentBatches, setRecentBatches] = useState([])
  const [upcomingVaccinations, setUpcomingVaccinations] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, batchesRes, vacRes] = await Promise.all([
          api.get('/dashboard/stats'),
          api.get('/batches?limit=5'),
          api.get('/health/upcoming-vaccinations'),
        ])
        setStats(statsRes.data)
        setRecentBatches(batchesRes.data.batches || [])
        setUpcomingVaccinations(vacRes.data.vaccinations || [])
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return (
    <div className="page-loader">
      <div className="spinner spinner-dark" />
      <span>Loading dashboard...</span>
    </div>
  )

  const statCards = [
    { label: 'Total Chickens', value: stats?.total_chickens ?? 0, icon: Layers, color: 'blue', suffix: ' birds' },
    { label: 'Active Batches', value: stats?.active_batches ?? 0, icon: Building2, color: 'green' },
    { label: 'Mortality Rate', value: `${stats?.mortality_rate ?? 0}%`, icon: AlertTriangle, color: 'red' },
    { label: 'Est. Profit/Loss', value: formatCurrency(stats?.estimated_profit ?? 0), icon: DollarSign, color: stats?.estimated_profit >= 0 ? 'green' : 'red' },
  ]

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Overview of your poultry farm operations</p>
        </div>
        <Link to="/dashboard/batches/new" className="btn btn-primary btn-sm">
          <Plus size={15} /> New Batch
        </Link>
      </div>

      <div className="page-content">
        {/* Stat Cards */}
        <div className="stat-cards">
          {statCards.map(({ label, value, icon: Icon, color, suffix }) => (
            <div key={label} className="stat-card">
              <div className={`stat-icon ${color}`}><Icon size={20} /></div>
              <div>
                <div className="stat-value">{value}{suffix}</div>
                <div className="stat-label">{label}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid-2" style={{ gap: '1.5rem' }}>
          {/* Recent Batches */}
          <div className="card">
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 700 }}>Recent Batches</h3>
              <Link to="/dashboard/batches" style={{ fontSize: '0.8rem', color: 'var(--green-main)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                View all <ArrowRight size={13} />
              </Link>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              {recentBatches.length === 0 ? (
                <div className="empty-state">
                  <Layers size={32} />
                  <h3>No batches yet</h3>
                  <p>Add your first chicken batch to get started</p>
                  <Link to="/dashboard/batches/new" className="btn btn-primary btn-sm mt-2">
                    <Plus size={14} /> Add Batch
                  </Link>
                </div>
              ) : (
                recentBatches.map(batch => {
                  const status = getBatchStatus(batch)
                  const statusInfo = BATCH_STATUSES[status]
                  return (
                    <Link key={batch.id} to={`/dashboard/batches/${batch.id}`} style={{ display: 'block', padding: '0.875rem 1.25rem', borderBottom: '1px solid var(--gray-200)', transition: 'background 0.2s' }}
                      onMouseEnter={e => e.currentTarget.style.background = 'var(--gray-100)'}
                      onMouseLeave={e => e.currentTarget.style.background = ''}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{batch.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', marginTop: '0.125rem' }}>
                            {batch.chicken_type} · {batch.current_count} birds · {calcAge(batch.acquisition_date)} days old
                          </div>
                        </div>
                        <span className={`badge badge-${statusInfo?.color || 'gray'}`}>{statusInfo?.label}</span>
                      </div>
                    </Link>
                  )
                })
              )}
            </div>
          </div>

          {/* Upcoming Vaccinations */}
          <div className="card">
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontWeight: 700 }}>Upcoming Vaccinations</h3>
              <Link to="/dashboard/health" style={{ fontSize: '0.8rem', color: 'var(--green-main)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                View all <ArrowRight size={13} />
              </Link>
            </div>
            <div className="card-body" style={{ padding: 0 }}>
              {upcomingVaccinations.length === 0 ? (
                <div className="empty-state">
                  <Bell size={32} />
                  <h3>No upcoming vaccinations</h3>
                  <p>Schedule vaccinations in the Health section</p>
                </div>
              ) : (
                upcomingVaccinations.map(vac => (
                  <div key={vac.id} style={{ padding: '0.875rem 1.25rem', borderBottom: '1px solid var(--gray-200)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.875rem' }}>{vac.vaccine_name}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)' }}>{vac.batch_name}</div>
                    </div>
                    <span className="badge badge-orange">{formatDate(vac.scheduled_date)}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Financial Summary */}
        {stats && (
          <div className="card mt-3">
            <div className="card-header">
              <h3 style={{ fontWeight: 700 }}>Financial Summary</h3>
            </div>
            <div className="card-body">
              <div className="grid-3">
                <div style={{ textAlign: 'center', padding: '1rem', background: 'var(--red-light)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--red)' }}>{formatCurrency(stats.total_expenses)}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--gray-600)', marginTop: '0.25rem' }}>Total Expenses</div>
                </div>
                <div style={{ textAlign: 'center', padding: '1rem', background: 'var(--green-pale)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--green-dark)' }}>{formatCurrency(stats.total_revenue)}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--gray-600)', marginTop: '0.25rem' }}>Total Revenue</div>
                </div>
                <div style={{ textAlign: 'center', padding: '1rem', background: stats.estimated_profit >= 0 ? 'var(--green-pale)' : 'var(--red-light)', borderRadius: 'var(--radius-sm)' }}>
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: stats.estimated_profit >= 0 ? 'var(--green-dark)' : 'var(--red)' }}>
                    {formatCurrency(stats.estimated_profit)}
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--gray-600)', marginTop: '0.25rem' }}>Estimated Profit</div>
                </div>
              </div>
              <div style={{ textAlign: 'right', marginTop: '1rem' }}>
                <Link to="/dashboard/finances" className="btn btn-ghost btn-sm">
                  View Full Report <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Ready to Sell Alert */}
        {(() => {
          const readyBatches = recentBatches.filter(b => {
            const ageDays = calcAge(b.acquisition_date)
            const ageWeeks = ageDays / 7
            const progress = getGrowthProgress(b.current_avg_weight, b.target_selling_weight)
            const mortalityPct = b.initial_count > 0 ? ((b.initial_count - b.current_count) / b.initial_count) * 100 : 0
            return progress >= 90 && ageWeeks >= (b.expected_maturity_age_weeks || 8) * 0.9 && mortalityPct <= 5 && b.status !== 'completed'
          })
          if (readyBatches.length === 0) return null
          return (
            <div className="ready-to-sell-alert mt-3">
              <div className="ready-to-sell-alert-icon"><CheckCircle size={24} /></div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: '0.25rem' }}>
                  🎉 {readyBatches.length} batch{readyBatches.length > 1 ? 'es are' : ' is'} ready to sell!
                </div>
                <div style={{ fontSize: '0.875rem', opacity: 0.85 }}>
                  {readyBatches.map(b => b.name).join(', ')} — advertise now to reach buyers across Kenya
                </div>
              </div>
              <Link to="/dashboard/marketplace" className="btn btn-white btn-sm" style={{ flexShrink: 0 }}>
                <ShoppingBag size={14} /> Advertise Now
              </Link>
            </div>
          )
        })()}

        {/* Quick Actions */}
        <div className="card mt-3">
          <div className="card-header"><h3 style={{ fontWeight: 700 }}>Quick Actions</h3></div>
          <div className="card-body">
            <div className="grid-4" style={{ gap: '0.75rem' }}>
              {[
                { to: '/dashboard/farms', icon: Building2, label: 'Add Farm' },
                { to: '/dashboard/batches', icon: Layers, label: 'New Batch' },
                { to: '/dashboard/growth', icon: TrendingUp, label: 'Record Weight' },
                { to: '/dashboard/marketplace', icon: ShoppingBag, label: 'Create Listing' },
              ].map(({ to, icon: Icon, label }) => (
                <Link key={to} to={to} className="btn btn-ghost" style={{ flexDirection: 'column', gap: '0.375rem', padding: '1rem', height: 'auto' }}>
                  <Icon size={20} color="var(--green-main)" />
                  <span style={{ fontSize: '0.8rem' }}>{label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
