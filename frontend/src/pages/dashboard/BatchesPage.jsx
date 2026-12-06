import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, Layers, TrendingUp, AlertTriangle, Edit2, Eye, ShoppingBag } from 'lucide-react'
import api from '../../utils/api'
import {
  CHICKEN_TYPES, BROILER_BREEDS, KIENYEJI_BREEDS,
  calcAge, getBatchStatus, BATCH_STATUSES, formatDate, formatCurrency, getGrowthProgress
} from '../../utils/helpers'
import Modal from '../../components/Modal'
import toast from 'react-hot-toast'

const emptyForm = {
  farm_id: '', name: '', chicken_type: 'Broiler', breed: '', initial_count: '',
  acquisition_date: '', initial_cost: '', expected_maturity_age_weeks: '',
  target_selling_weight: '', notes: '',
}

export default function BatchesPage() {
  const [batches, setBatches] = useState([])
  const [farms, setFarms] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const navigate = useNavigate()

  const load = async () => {
    try {
      const [bRes, fRes] = await Promise.all([api.get('/batches'), api.get('/farms')])
      setBatches(bRes.data.batches || [])
      setFarms(fRes.data.farms || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }))

  const breeds = form.chicken_type === 'Broiler' ? BROILER_BREEDS : KIENYEJI_BREEDS
  const defaultMaturity = form.chicken_type === 'Broiler' ? 7 : 20
  const defaultWeight = form.chicken_type === 'Broiler' ? 2.5 : 1.8

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { data } = await api.post('/batches', {
        ...form,
        initial_count: Number(form.initial_count),
        initial_cost: Number(form.initial_cost),
        expected_maturity_age_weeks: Number(form.expected_maturity_age_weeks || defaultMaturity),
        target_selling_weight: Number(form.target_selling_weight || defaultWeight),
      })
      toast.success('Batch created successfully!')
      setShowModal(false)
      navigate(`/dashboard/batches/${data.batch.id}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create batch')
    } finally { setSaving(false) }
  }

  if (loading) return <div className="page-loader"><div className="spinner spinner-dark" /></div>

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Chicken Batches</h1>
          <p>Manage and track all your chicken batches</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowModal(true)}>
          <Plus size={15} /> New Batch
        </button>
      </div>

      <div className="page-content">
        {batches.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <Layers size={48} />
              <h3>No batches yet</h3>
              <p>Register your first chicken batch to start tracking growth and health</p>
              <button className="btn btn-primary mt-2" onClick={() => setShowModal(true)}>
                <Plus size={15} /> Add First Batch
              </button>
            </div>
          </div>
        ) : (
          <div className="grid-3">
            {batches.map(batch => {
              const status = getBatchStatus(batch)
              const statusInfo = BATCH_STATUSES[status]
              const ageDays = calcAge(batch.acquisition_date)
              const progress = getGrowthProgress(batch.current_avg_weight, batch.target_selling_weight)
              const mortalityPct = batch.initial_count > 0
                ? (((batch.initial_count - batch.current_count) / batch.initial_count) * 100).toFixed(1)
                : 0
              const ageWeeks = ageDays / 7
              const maturityWeeks = batch.expected_maturity_age_weeks || 8
              const isReadyToSell = progress >= 90 && ageWeeks >= maturityWeeks * 0.9 && parseFloat(mortalityPct) <= 5 && batch.status !== 'completed'

              return (
                <div key={batch.id} className="batch-card">
                  <div className="batch-card-header">
                    <div>
                      <div className="batch-card-title">{batch.name}</div>
                      <div className="batch-card-subtitle">{batch.chicken_type} · {batch.breed}</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.375rem' }}>
                      {isReadyToSell && (
                        <span className="badge" style={{ background: 'var(--green-main)', color: 'white', fontSize: '0.7rem' }}>
                          ✅ Ready to Sell
                        </span>
                      )}
                      <span className={`badge badge-${statusInfo?.color || 'gray'}`}>{statusInfo?.label}</span>
                    </div>
                  </div>

                  <div className="batch-progress">
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--gray-400)' }}>
                      <span>Weight Progress</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className={`progress-fill ${progress >= 90 ? 'green' : progress >= 70 ? 'orange' : ''}`} style={{ width: `${progress}%` }} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--gray-400)', marginTop: '0.25rem' }}>
                      <span>{batch.current_avg_weight || 0} kg current</span>
                      <span>{batch.target_selling_weight} kg target</span>
                    </div>
                  </div>

                  <div className="batch-stats">
                    <div className="batch-stat">
                      <div className="batch-stat-value">{batch.current_count}</div>
                      <div className="batch-stat-label">Birds</div>
                    </div>
                    <div className="batch-stat">
                      <div className="batch-stat-value">{ageDays}d</div>
                      <div className="batch-stat-label">Age</div>
                    </div>
                    <div className="batch-stat">
                      <div className="batch-stat-value" style={{ color: mortalityPct > 5 ? 'var(--red)' : 'inherit' }}>
                        {mortalityPct}%
                      </div>
                      <div className="batch-stat-label">Mortality</div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', paddingTop: '0.875rem', borderTop: '1px solid var(--gray-200)' }}>
                    <Link to={`/dashboard/batches/${batch.id}`} className="btn btn-ghost btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
                      <Eye size={13} /> View
                    </Link>
                    {isReadyToSell ? (
                      <Link to={`/dashboard/marketplace?batch_id=${batch.id}&chicken_type=${batch.chicken_type}&breed=${encodeURIComponent(batch.breed)}&quantity=${batch.current_count}&weight=${batch.current_avg_weight}`} className="btn btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
                        <ShoppingBag size={13} /> Advertise
                      </Link>
                    ) : (
                      <Link to={`/dashboard/batches/${batch.id}`} className="btn btn-primary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
                        <TrendingUp size={13} /> Record
                      </Link>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {showModal && (
        <Modal
          title="Register New Batch"
          onClose={() => setShowModal(false)}
          size="lg"
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? <><span className="spinner" /> Creating...</> : 'Create Batch'}
              </button>
            </>
          }
        >
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {farms.length === 0 && (
              <div className="alert alert-warning">
                You need to <Link to="/dashboard/farms" style={{ fontWeight: 600 }}>add a farm</Link> before creating a batch.
              </div>
            )}
            <div className="form-group">
              <label className="form-label">Farm *</label>
              <select className="form-input" value={form.farm_id} onChange={set('farm_id')} required>
                <option value="">Select farm</option>
                {farms.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
              </select>
            </div>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Batch Name *</label>
                <input className="form-input" value={form.name} onChange={set('name')} placeholder="e.g. Batch A - Jan 2025" required />
              </div>
              <div className="form-group">
                <label className="form-label">Chicken Type *</label>
                <select className="form-input" value={form.chicken_type} onChange={set('chicken_type')}>
                  {CHICKEN_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Breed *</label>
                <select className="form-input" value={form.breed} onChange={set('breed')} required>
                  <option value="">Select breed</option>
                  {breeds.map(b => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Number of Chicks *</label>
                <input type="number" className="form-input" value={form.initial_count} onChange={set('initial_count')} placeholder="e.g. 500" min="1" required />
              </div>
            </div>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Acquisition Date *</label>
                <input type="date" className="form-input" value={form.acquisition_date} onChange={set('acquisition_date')} required />
              </div>
              <div className="form-group">
                <label className="form-label">Initial Cost (KES) *</label>
                <input type="number" className="form-input" value={form.initial_cost} onChange={set('initial_cost')} placeholder="e.g. 15000" min="0" required />
              </div>
            </div>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Expected Maturity (weeks)</label>
                <input type="number" className="form-input" value={form.expected_maturity_age_weeks} onChange={set('expected_maturity_age_weeks')} placeholder={`Default: ${defaultMaturity} weeks`} min="1" />
                <span className="form-hint">Broilers: ~7 weeks. Kienyeji: 16–24 weeks.</span>
              </div>
              <div className="form-group">
                <label className="form-label">Target Selling Weight (kg)</label>
                <input type="number" className="form-input" value={form.target_selling_weight} onChange={set('target_selling_weight')} placeholder={`Default: ${defaultWeight} kg`} min="0.1" step="0.1" />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Notes (optional)</label>
              <textarea className="form-input" rows={2} value={form.notes} onChange={set('notes')} placeholder="Any additional notes about this batch..." />
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
