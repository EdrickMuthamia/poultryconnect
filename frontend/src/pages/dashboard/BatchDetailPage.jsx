import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft, TrendingUp, Plus, AlertTriangle, Scale,
  CheckCircle, XCircle, ShoppingBag, Clock, Target,
  Thermometer, Weight, Calendar, Star
} from 'lucide-react'
import api from '../../utils/api'
import { calcAge, formatDate, formatCurrency, getBatchStatus, BATCH_STATUSES, getGrowthProgress } from '../../utils/helpers'
import Modal from '../../components/Modal'
import toast from 'react-hot-toast'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function BatchDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [batch, setBatch] = useState(null)
  const [growthRecords, setGrowthRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [showWeightModal, setShowWeightModal] = useState(false)
  const [showMortalityModal, setShowMortalityModal] = useState(false)
  const [weightForm, setWeightForm] = useState({ avg_weight: '', recorded_date: new Date().toISOString().split('T')[0], notes: '' })
  const [mortalityForm, setMortalityForm] = useState({ count: '', cause: '', recorded_date: new Date().toISOString().split('T')[0], notes: '' })
  const [saving, setSaving] = useState(false)

  const load = async () => {
    try {
      const [bRes, gRes] = await Promise.all([
        api.get(`/batches/${id}`),
        api.get(`/batches/${id}/growth`),
      ])
      setBatch(bRes.data.batch)
      setGrowthRecords(gRes.data.records || [])
    } catch { navigate('/dashboard/batches') }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [id])

  const handleWeightSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post(`/batches/${id}/growth`, { ...weightForm, avg_weight: Number(weightForm.avg_weight) })
      toast.success('Weight recorded!')
      setShowWeightModal(false)
      load()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to record weight') }
    finally { setSaving(false) }
  }

  const handleMortalitySave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post(`/batches/${id}/mortality`, { ...mortalityForm, count: Number(mortalityForm.count) })
      toast.success('Mortality recorded')
      setShowMortalityModal(false)
      load()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to record mortality') }
    finally { setSaving(false) }
  }

  if (loading) return <div className="page-loader"><div className="spinner spinner-dark" /></div>
  if (!batch) return null

  const status = getBatchStatus(batch)
  const statusInfo = BATCH_STATUSES[status]
  const ageDays = calcAge(batch.acquisition_date)
  const ageWeeks = ageDays / 7
  const progress = getGrowthProgress(batch.current_avg_weight, batch.target_selling_weight)
  const mortalityPct = batch.initial_count > 0
    ? (((batch.initial_count - batch.current_count) / batch.initial_count) * 100).toFixed(1)
    : 0
  const maturityWeeks = batch.expected_maturity_age_weeks || 8

  // Sell-readiness checks
  const checks = [
    {
      label: 'Weight reached target',
      pass: progress >= 90,
      detail: `${batch.current_avg_weight || 0} kg / ${batch.target_selling_weight} kg target (${progress}%)`,
      icon: Weight,
    },
    {
      label: 'Age is sufficient',
      pass: ageWeeks >= maturityWeeks * 0.9,
      detail: `${ageWeeks.toFixed(1)} weeks / ${maturityWeeks} weeks expected`,
      icon: Calendar,
    },
    {
      label: 'Mortality rate is acceptable',
      pass: parseFloat(mortalityPct) <= 5,
      detail: `${mortalityPct}% mortality (ideal ≤ 5%)`,
      icon: Thermometer,
    },
    {
      label: 'Batch is still active',
      pass: batch.status !== 'completed',
      detail: batch.status === 'completed' ? 'Batch already marked as completed' : 'Batch is active',
      icon: Target,
    },
  ]
  const passedChecks = checks.filter(c => c.pass).length
  const isReadyToSell = passedChecks >= 3

  const chartData = growthRecords.map(r => ({
    date: formatDate(r.recorded_date),
    weight: r.avg_weight,
    target: batch.target_selling_weight,
  }))

  // Pre-fill listing form values for the advertise link
  const advertiseParams = new URLSearchParams({
    batch_id: batch.id,
    batch_name: batch.name,
    chicken_type: batch.chicken_type,
    breed: batch.breed,
    quantity: batch.current_count,
    weight: batch.current_avg_weight || '',
  }).toString()

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <Link to="/dashboard/batches" className="btn btn-ghost btn-sm"><ArrowLeft size={15} /></Link>
          <div>
            <h1>{batch.name}</h1>
            <p>{batch.chicken_type} · {batch.breed} · {batch.farm_name}</p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setShowMortalityModal(true)}>
            <AlertTriangle size={14} /> Record Mortality
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowWeightModal(true)}>
            <Scale size={14} /> Record Weight
          </button>
        </div>
      </div>

      <div className="page-content">

        {/* ===== SELL READINESS PANEL ===== */}
        <div className={`sell-readiness-panel ${isReadyToSell ? 'ready' : 'not-ready'}`}>
          <div className="sell-readiness-header">
            <div className="sell-readiness-icon">
              {isReadyToSell ? <CheckCircle size={28} /> : <Clock size={28} />}
            </div>
            <div>
              <h2 className="sell-readiness-title">
                {isReadyToSell ? '🎉 Your chickens are ready to sell!' : '⏳ Not quite ready yet'}
              </h2>
              <p className="sell-readiness-sub">
                {isReadyToSell
                  ? `${batch.current_count} birds at ${batch.current_avg_weight} kg avg — perfect for market!`
                  : `${passedChecks} of ${checks.length} readiness checks passed. Keep tracking growth.`}
              </p>
            </div>
            {isReadyToSell && (
              <Link
                to={`/dashboard/marketplace?${advertiseParams}`}
                className="btn btn-advertise"
              >
                <ShoppingBag size={16} /> Advertise Now
              </Link>
            )}
          </div>

          <div className="sell-readiness-checks">
            {checks.map(({ label, pass, detail, icon: Icon }) => (
              <div key={label} className={`readiness-check ${pass ? 'pass' : 'fail'}`}>
                <div className="readiness-check-icon">
                  {pass ? <CheckCircle size={16} /> : <XCircle size={16} />}
                </div>
                <div>
                  <div className="readiness-check-label">{label}</div>
                  <div className="readiness-check-detail">{detail}</div>
                </div>
              </div>
            ))}
          </div>

          {isReadyToSell && (
            <div className="sell-readiness-tip">
              <Star size={14} fill="currentColor" />
              <span>
                <strong>Tip:</strong> Add a photo to your listing and mark it as Featured to attract more buyers faster!
              </span>
            </div>
          )}
        </div>

        {/* Key Stats */}
        <div className="stat-cards" style={{ marginBottom: '1.5rem' }}>
          {[
            { label: 'Current Birds', value: batch.current_count, sub: `of ${batch.initial_count} initial` },
            { label: 'Age', value: `${ageDays} days`, sub: `${ageWeeks.toFixed(1)} weeks` },
            { label: 'Avg Weight', value: `${batch.current_avg_weight || 0} kg`, sub: `Target: ${batch.target_selling_weight} kg` },
            { label: 'Mortality', value: `${mortalityPct}%`, sub: `${batch.initial_count - batch.current_count} birds lost` },
          ].map(({ label, value, sub }) => (
            <div key={label} className="stat-card">
              <div>
                <div className="stat-value">{value}</div>
                <div className="stat-label">{label}</div>
                <div style={{ fontSize: '0.7rem', color: 'var(--gray-400)', marginTop: '0.125rem' }}>{sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Progress */}
        <div className="card mb-3">
          <div className="card-body">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <h3 style={{ fontWeight: 700 }}>Growth Progress</h3>
              <span className={`badge badge-${statusInfo?.color || 'gray'}`}>{statusInfo?.label}</span>
            </div>
            <div className="progress-bar" style={{ height: 12 }}>
              <div
                className={`progress-fill ${progress >= 90 ? 'green' : progress >= 70 ? 'orange' : ''}`}
                style={{ width: `${progress}%` }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--gray-400)', marginTop: '0.5rem' }}>
              <span>0 kg</span>
              <span style={{ fontWeight: 600, color: 'var(--charcoal)' }}>{progress}% of target</span>
              <span>{batch.target_selling_weight} kg</span>
            </div>
          </div>
        </div>

        {/* Growth Chart */}
        {chartData.length > 1 && (
          <div className="card mb-3">
            <div className="card-header"><h3 style={{ fontWeight: 700 }}>Weight History</h3></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-200)" />
                  <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} unit=" kg" />
                  <Tooltip formatter={(v) => `${v} kg`} />
                  <Line type="monotone" dataKey="weight" stroke="var(--green-main)" strokeWidth={2} dot={{ r: 4 }} name="Avg Weight" />
                  <Line type="monotone" dataKey="target" stroke="var(--orange)" strokeWidth={1.5} strokeDasharray="5 5" dot={false} name="Target" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Batch Details */}
        <div className="card">
          <div className="card-header"><h3 style={{ fontWeight: 700 }}>Batch Information</h3></div>
          <div className="card-body">
            <div className="grid-2" style={{ gap: '1rem' }}>
              {[
                ['Farm', batch.farm_name],
                ['Acquisition Date', formatDate(batch.acquisition_date)],
                ['Initial Cost', formatCurrency(batch.initial_cost)],
                ['Expected Maturity', `${batch.expected_maturity_age_weeks} weeks`],
                ['Target Weight', `${batch.target_selling_weight} kg`],
                ['Status', statusInfo?.label],
              ].map(([label, value]) => (
                <div key={label}>
                  <div style={{ fontSize: '0.75rem', color: 'var(--gray-400)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
                  <div style={{ fontWeight: 600, marginTop: '0.125rem' }}>{value}</div>
                </div>
              ))}
            </div>
            {batch.notes && (
              <div style={{ marginTop: '1rem', padding: '0.875rem', background: 'var(--gray-100)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem' }}>
                {batch.notes}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Weight Modal */}
      {showWeightModal && (
        <Modal title="Record Weight Update" onClose={() => setShowWeightModal(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setShowWeightModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleWeightSave} disabled={saving}>
                {saving ? <><span className="spinner" /> Saving...</> : 'Save Record'}
              </button>
            </>
          }
        >
          <form onSubmit={handleWeightSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="alert alert-info">
              Weigh a sample of 10–20 birds and enter the average weight.
            </div>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Average Weight (kg) *</label>
                <input type="number" className="form-input" value={weightForm.avg_weight} onChange={e => setWeightForm(f => ({ ...f, avg_weight: e.target.value }))} placeholder="e.g. 1.8" step="0.01" min="0.01" required />
              </div>
              <div className="form-group">
                <label className="form-label">Date *</label>
                <input type="date" className="form-input" value={weightForm.recorded_date} onChange={e => setWeightForm(f => ({ ...f, recorded_date: e.target.value }))} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Notes (optional)</label>
              <textarea className="form-input" rows={2} value={weightForm.notes} onChange={e => setWeightForm(f => ({ ...f, notes: e.target.value }))} placeholder="Any observations..." />
            </div>
          </form>
        </Modal>
      )}

      {/* Mortality Modal */}
      {showMortalityModal && (
        <Modal title="Record Mortality" onClose={() => setShowMortalityModal(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setShowMortalityModal(false)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleMortalitySave} disabled={saving}>
                {saving ? <><span className="spinner" /> Saving...</> : 'Record Mortality'}
              </button>
            </>
          }
        >
          <form onSubmit={handleMortalitySave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Number of Deaths *</label>
                <input type="number" className="form-input" value={mortalityForm.count} onChange={e => setMortalityForm(f => ({ ...f, count: e.target.value }))} placeholder="e.g. 3" min="1" max={batch.current_count} required />
              </div>
              <div className="form-group">
                <label className="form-label">Date *</label>
                <input type="date" className="form-input" value={mortalityForm.recorded_date} onChange={e => setMortalityForm(f => ({ ...f, recorded_date: e.target.value }))} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Cause of Death</label>
              <select className="form-input" value={mortalityForm.cause} onChange={e => setMortalityForm(f => ({ ...f, cause: e.target.value }))}>
                <option value="">Unknown / Not specified</option>
                <option value="Disease">Disease</option>
                <option value="Predator">Predator attack</option>
                <option value="Injury">Injury</option>
                <option value="Suffocation">Suffocation</option>
                <option value="Starvation">Starvation / Dehydration</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea className="form-input" rows={2} value={mortalityForm.notes} onChange={e => setMortalityForm(f => ({ ...f, notes: e.target.value }))} placeholder="Additional observations..." />
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
