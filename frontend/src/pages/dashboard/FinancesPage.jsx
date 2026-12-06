import { useEffect, useState } from 'react'
import { DollarSign, Plus, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight } from 'lucide-react'
import api from '../../utils/api'
import Modal from '../../components/Modal'
import { formatCurrency, formatDate } from '../../utils/helpers'
import toast from 'react-hot-toast'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

const EXPENSE_CATEGORIES = ['Chick Purchase', 'Feed', 'Medication', 'Vaccination', 'Transport', 'Equipment', 'Labour', 'Other']

export default function FinancesPage() {
  const [summary, setSummary] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [batches, setBatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [txType, setTxType] = useState('expense')
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ batch_id: '', category: '', amount: '', description: '', transaction_date: new Date().toISOString().split('T')[0] })

  const set = (f) => (e) => setForm(prev => ({ ...prev, [f]: e.target.value }))

  const load = async () => {
    try {
      const [sRes, tRes, bRes] = await Promise.all([
        api.get('/finances/summary'),
        api.get('/finances/transactions'),
        api.get('/batches'),
      ])
      setSummary(sRes.data)
      setTransactions(tRes.data.transactions || [])
      setBatches(bRes.data.batches || [])
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const openModal = (type) => {
    setTxType(type)
    setForm({ batch_id: '', category: type === 'revenue' ? 'Chicken Sale' : '', amount: '', description: '', transaction_date: new Date().toISOString().split('T')[0] })
    setShowModal(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await api.post('/finances/transactions', { ...form, type: txType, amount: Number(form.amount) })
      toast.success(`${txType === 'expense' ? 'Expense' : 'Revenue'} recorded`)
      setShowModal(false)
      load()
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save') }
    finally { setSaving(false) }
  }

  if (loading) return <div className="page-loader"><div className="spinner spinner-dark" /></div>

  const chartData = summary?.monthly_data || []

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Financial Management</h1>
          <p>Track expenses, revenue and profitability</p>
        </div>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn btn-ghost btn-sm" onClick={() => openModal('expense')}>
            <ArrowDownRight size={14} /> Add Expense
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => openModal('revenue')}>
            <ArrowUpRight size={14} /> Record Revenue
          </button>
        </div>
      </div>

      <div className="page-content">
        {/* Summary Cards */}
        <div className="stat-cards mb-3">
          {[
            { label: 'Total Expenses', value: formatCurrency(summary?.total_expenses), icon: TrendingDown, color: 'red' },
            { label: 'Total Revenue', value: formatCurrency(summary?.total_revenue), icon: TrendingUp, color: 'green' },
            { label: 'Estimated Profit', value: formatCurrency(summary?.profit), icon: DollarSign, color: summary?.profit >= 0 ? 'green' : 'red' },
            { label: 'Active Batches', value: summary?.active_batches || 0, icon: DollarSign, color: 'blue' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="stat-card">
              <div className={`stat-icon ${color}`}><Icon size={20} /></div>
              <div>
                <div className="stat-value" style={{ fontSize: '1.25rem' }}>{value}</div>
                <div className="stat-label">{label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Chart */}
        {chartData.length > 0 && (
          <div className="card mb-3">
            <div className="card-header"><h3 style={{ fontWeight: 700 }}>Monthly Overview</h3></div>
            <div className="card-body">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-200)" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v/1000).toFixed(0)}K`} />
                  <Tooltip formatter={v => formatCurrency(v)} />
                  <Legend />
                  <Bar dataKey="expenses" fill="var(--red)" name="Expenses" radius={[3,3,0,0]} />
                  <Bar dataKey="revenue" fill="var(--green-main)" name="Revenue" radius={[3,3,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Transactions */}
        <div className="card">
          <div className="card-header"><h3 style={{ fontWeight: 700 }}>Recent Transactions</h3></div>
          {transactions.length === 0 ? (
            <div className="empty-state">
              <DollarSign size={40} />
              <h3>No transactions yet</h3>
              <p>Start recording your expenses and revenue</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Type</th>
                    <th>Category</th>
                    <th>Batch</th>
                    <th>Description</th>
                    <th>Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map(t => (
                    <tr key={t.id}>
                      <td>{formatDate(t.transaction_date)}</td>
                      <td>
                        <span className={`badge badge-${t.type === 'revenue' ? 'green' : 'red'}`}>
                          {t.type === 'revenue' ? '↑ Revenue' : '↓ Expense'}
                        </span>
                      </td>
                      <td>{t.category}</td>
                      <td style={{ color: 'var(--gray-400)', fontSize: '0.8rem' }}>{t.batch_name || '—'}</td>
                      <td style={{ color: 'var(--gray-600)', fontSize: '0.875rem' }}>{t.description || '—'}</td>
                      <td style={{ fontWeight: 700, color: t.type === 'revenue' ? 'var(--green-dark)' : 'var(--red)' }}>
                        {t.type === 'revenue' ? '+' : '-'}{formatCurrency(t.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {showModal && (
        <Modal title={txType === 'expense' ? 'Record Expense' : 'Record Revenue'} onClose={() => setShowModal(false)}
          footer={
            <>
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className={`btn ${txType === 'expense' ? 'btn-danger' : 'btn-primary'}`} onClick={handleSave} disabled={saving}>
                {saving ? <><span className="spinner" /> Saving...</> : `Save ${txType === 'expense' ? 'Expense' : 'Revenue'}`}
              </button>
            </>
          }
        >
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Batch (optional)</label>
              <select className="form-input" value={form.batch_id} onChange={set('batch_id')}>
                <option value="">General / Not batch-specific</option>
                {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Category *</label>
                {txType === 'expense' ? (
                  <select className="form-input" value={form.category} onChange={set('category')} required>
                    <option value="">Select category</option>
                    {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                ) : (
                  <select className="form-input" value={form.category} onChange={set('category')} required>
                    <option value="Chicken Sale">Chicken Sale</option>
                    <option value="Egg Sale">Egg Sale</option>
                    <option value="Manure Sale">Manure Sale</option>
                    <option value="Other">Other</option>
                  </select>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Amount (KES) *</label>
                <input type="number" className="form-input" value={form.amount} onChange={set('amount')} placeholder="e.g. 5000" min="1" required />
              </div>
            </div>
            <div className="grid-2" style={{ gap: '1rem' }}>
              <div className="form-group">
                <label className="form-label">Date *</label>
                <input type="date" className="form-input" value={form.transaction_date} onChange={set('transaction_date')} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Description</label>
              <input className="form-input" value={form.description} onChange={set('description')} placeholder="Brief description..." />
            </div>
          </form>
        </Modal>
      )}
    </div>
  )
}
