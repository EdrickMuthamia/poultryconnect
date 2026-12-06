import { useEffect, useState } from 'react'
import { Plus, Heart, Syringe, Pill, AlertCircle } from 'lucide-react'
import api from '../../utils/api'
import Modal from '../../components/Modal'
import { formatDate } from '../../utils/helpers'
import toast from 'react-hot-toast'

const tabs = ['Vaccinations', 'Medications', 'Feed Records', 'Observations']

export default function HealthPage() {
  const [activeTab, setActiveTab] = useState(0)
  const [batches, setBatches] = useState([])
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({})

  const endpoints = ['/health/vaccinations', '/health/medications', '/health/feed', '/health/observations']
  const set = (f) => (e) => setForm(prev => ({ ...prev, [f]: e.target.value }))

  const load = async () => {
    setLoading(true)
    try {
      const [bRes, rRes] = await Promise.all([api.get('/farms'), api.get(endpoints[activeTab])])
      // flatten batches from farms
      const allBatches = []
      for (const farm of (bRes.data.farms || [])) {
        const batchRes = await api.get(`/batches?farm_id=${farm.id}`)
        allBatches.push(...(batchRes.data.batches || []))
      }
      setBatches(allBatches)
      setRecords(rRes.data.records || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [activeTab])

  const getEmptyForm = () => {
    const base = { batch_id: '', recorded_date: new Date().toISOString().split('T')[0], notes: '' }
    if (activeTab === 0) return { ...base, vaccine_name: '', dose: '', scheduled_date: '', administered_by: '' }
    if (activeTab === 1) return { ...base, medication_name: '', dose: '', reason: '', duration_days: '' }
    if (activeTab === 2) return { ...base, feed_type: '', quantity_kg: '', cost: '', supplier: '' }
    return { ...base, observation: '', severity: 'normal' }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post(endpoints[activeTab], form)
      toast.success('Record saved successfully')
      setShowModal(false)
      load()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save') }
    finally { setSaving(false) }
  }

  const openModal = () => { setForm(getEmptyForm()); setShowModal(true) }

  const tabLabels = ['Vaccination', 'Medication', 'Feed', 'Observation']

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Health & Feeding</h1>
          <p>Track vaccinations, medications, and feed records</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={openModal}>
          <Plus size={15} /> Add {tabLabels[activeTab]}
        </button>
      </div>

      <div className="page-content">
        <div className="tabs">
          {tabs.map((t, i) => (
            <button key={t} className={`tab-btn ${activeTab === i ? 'active' : ''}`} onClick={() => setActiveTab(i)}>{t}</button>
          ))}
        </div>

        {loading ? (
          <div className="page-loader"><div className="spinner spinner-dark" /></div>
        ) : records.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <Heart size={40} />
              <h3>No {tabs[activeTab].toLowerCase()} recorded</h3>
              <p>Start recording to keep your flock healthy</p>
              <button className="btn btn-primary btn-sm mt-2" onClick={openModal}>
                <Plus size={14} /> Add Record
              </button>
            </div>
          </div>
        ) : (
          <div className="card">
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Batch</th>
                    {activeTab === 0 && <><th>Vaccine</th><th>Dose</th><th>Scheduled</th></>}
                    {activeTab === 1 && <><th>Medication</th><th>Dose</th><th>Reason</th></>}
                    {activeTab === 2 && <><th>Feed Type</th><th>Quantity (kg)</th><th>Cost (KES)</th></>}
                    {activeTab === 3 && <><th>Observation</th><th>Severity</th></>}
                    <th>Date</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map(r => (
                    <tr key={r.id}>
                      <td style={{ fontWeight: 600 }}>{r.batch_name}</td>
                      {activeTab === 0 && <><td>{r.vaccine_name}</td><td>{r.dose}</td><td>{formatDate(r.scheduled_date)}</td></>}
                      {activeTab === 1 && <><td>{r.medication_name}</td><td>{r.dose}</td><td>{r.reason}</td></>}
                      {activeTab === 2 && <><td>{r.feed_type}</td><td>{r.quantity_kg}</td><td>{r.cost?.toLocaleString()}</td></>}
                      {activeTab === 3 && <><td>{r.observation}</td><td><span className={`badge badge-${r.severity === 'critical' ? 'red' : r.severity === 'warning' ? 'orange' : 'green'}`}>{r.severity}</span></td></>}
                      <td>{formatDate(r.recorded_date)}</td>
                      <td style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>{r.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <Modal title={`Add ${tabLabels[activeTab]} Record`} onClose={() => setShowModal(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? <><span className="spinner" /> Saving...</> : 'Save Record'}
              </button>
            </>
          }
        >
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Batch *</label>
              <select className="form-input" value={form.batch_id} onChange={set('batch_id')} required>
                <option value="">Select batch</option>
                {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>

            {activeTab === 0 && (
              <>
                <div className="grid-2" style={{ gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Vaccine Name *</label>
                    <input className="form-input" value={form.vaccine_name || ''} onChange={set('vaccine_name')} placeholder="e.g. Newcastle Disease" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Dose</label>
                    <input className="form-input" value={form.dose || ''} onChange={set('dose')} placeholder="e.g. 1 drop per bird" />
                  </div>
                </div>
                <div className="grid-2" style={{ gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Scheduled Date</label>
                    <input type="date" className="form-input" value={form.scheduled_date || ''} onChange={set('scheduled_date')} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Administered By</label>
                    <input className="form-input" value={form.administered_by || ''} onChange={set('administered_by')} placeholder="Vet name or self" />
                  </div>
                </div>
              </>
            )}

            {activeTab === 1 && (
              <>
                <div className="grid-2" style={{ gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Medication Name *</label>
                    <input className="form-input" value={form.medication_name || ''} onChange={set('medication_name')} placeholder="e.g. Amprolium" required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Dose</label>
                    <input className="form-input" value={form.dose || ''} onChange={set('dose')} placeholder="e.g. 1ml per litre" />
                  </div>
                </div>
                <div className="grid-2" style={{ gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Reason</label>
                    <input className="form-input" value={form.reason || ''} onChange={set('reason')} placeholder="e.g. Coccidiosis prevention" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Duration (days)</label>
                    <input type="number" className="form-input" value={form.duration_days || ''} onChange={set('duration_days')} placeholder="e.g. 5" min="1" />
                  </div>
                </div>
              </>
            )}

            {activeTab === 2 && (
              <>
                <div className="grid-2" style={{ gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Feed Type *</label>
                    <select className="form-input" value={form.feed_type || ''} onChange={set('feed_type')} required>
                      <option value="">Select type</option>
                      <option value="Starter">Starter (0–3 weeks)</option>
                      <option value="Grower">Grower (3–6 weeks)</option>
                      <option value="Finisher">Finisher (6+ weeks)</option>
                      <option value="Layer">Layer mash</option>
                      <option value="Kienyeji">Kienyeji mash</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Quantity (kg) *</label>
                    <input type="number" className="form-input" value={form.quantity_kg || ''} onChange={set('quantity_kg')} placeholder="e.g. 50" min="0.1" step="0.1" required />
                  </div>
                </div>
                <div className="grid-2" style={{ gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label">Cost (KES)</label>
                    <input type="number" className="form-input" value={form.cost || ''} onChange={set('cost')} placeholder="e.g. 3500" min="0" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Supplier</label>
                    <input className="form-input" value={form.supplier || ''} onChange={set('supplier')} placeholder="e.g. Unga Feeds" />
                  </div>
                </div>
              </>
            )}

            {activeTab === 3 && (
              <>
                <div className="form-group">
                  <label className="form-label">Observation *</label>
                  <textarea className="form-input" rows={3} value={form.observation || ''} onChange={set('observation')} placeholder="Describe what you observed..." required />
                </div>
                <div className="form-group">
                  <label className="form-label">Severity</label>
                  <select className="form-input" value={form.severity || 'normal'} onChange={set('severity')}>
                    <option value="normal">Normal</option>
                    <option value="warning">Warning</option>
                    <option value="critical">Critical</option>
                  </select>
                </div>
              </>
            )}

            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Date *</label>
                <input type="date" className="form-input" value={form.recorded_date || ''} onChange={set('recorded_date')} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea className="form-input" rows={2} value={form.notes || ''} onChange={set('notes')} placeholder="Additional notes..." />
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
