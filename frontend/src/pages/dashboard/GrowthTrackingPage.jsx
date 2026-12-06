import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { TrendingUp, Scale, Plus, ArrowRight } from 'lucide-react'
import api from '../../utils/api'
import { calcAge, getBatchStatus, BATCH_STATUSES, getGrowthProgress, formatDate } from '../../utils/helpers'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'

export default function GrowthTrackingPage() {
  const [batches, setBatches] = useState([])
  const [selected, setSelected] = useState(null)
  const [growthRecords, setGrowthRecords] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/batches').then(({ data }) => {
      const active = (data.batches || []).filter(b => b.status !== 'completed')
      setBatches(active)
      if (active.length > 0) setSelected(active[0])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (!selected) return
    api.get(`/batches/${selected.id}/growth`).then(({ data }) => {
      setGrowthRecords(data.records || [])
    })
  }, [selected])

  if (loading) return <div className="page-loader"><div className="spinner spinner-dark" /></div>

  const chartData = growthRecords.map(r => ({
    date: formatDate(r.recorded_date),
    weight: r.avg_weight,
    target: selected?.target_selling_weight,
  }))

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Growth Tracking</h1>
          <p>Monitor weight progress across all your batches</p>
        </div>
      </div>

      <div className="page-content">
        {batches.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <TrendingUp size={48} />
              <h3>No active batches</h3>
              <p>Create a batch first to start tracking growth</p>
              <Link to="/dashboard/batches" className="btn btn-primary mt-2">
                <Plus size={14} /> Go to Batches
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Batch selector */}
            <div className="card mb-3">
              <div className="card-body">
                <div className="form-group" style={{ maxWidth: 360 }}>
                  <label className="form-label">Select Batch</label>
                  <select
                    className="form-input"
                    value={selected?.id || ''}
                    onChange={e => setSelected(batches.find(b => b.id === Number(e.target.value)))}
                  >
                    {batches.map(b => (
                      <option key={b.id} value={b.id}>{b.name} — {b.chicken_type}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {selected && (
              <>
                {/* Stats */}
                <div className="stat-cards mb-3">
                  {[
                    { label: 'Current Age', value: `${calcAge(selected.acquisition_date)} days` },
                    { label: 'Current Avg Weight', value: `${selected.current_avg_weight || 0} kg` },
                    { label: 'Target Weight', value: `${selected.target_selling_weight} kg` },
                    { label: 'Progress', value: `${getGrowthProgress(selected.current_avg_weight, selected.target_selling_weight)}%` },
                  ].map(({ label, value }) => (
                    <div key={label} className="stat-card">
                      <div>
                        <div className="stat-value" style={{ fontSize: '1.25rem' }}>{value}</div>
                        <div className="stat-label">{label}</div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Progress bar */}
                <div className="card mb-3">
                  <div className="card-body">
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 700 }}>Weight Progress</span>
                      <span className={`badge badge-${BATCH_STATUSES[getBatchStatus(selected)]?.color || 'gray'}`}>
                        {BATCH_STATUSES[getBatchStatus(selected)]?.label}
                      </span>
                    </div>
                    <div className="progress-bar" style={{ height: 14 }}>
                      <div
                        className="progress-fill"
                        style={{ width: `${getGrowthProgress(selected.current_avg_weight, selected.target_selling_weight)}%` }}
                      />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--gray-400)', marginTop: '0.375rem' }}>
                      <span>0 kg</span>
                      <span>{selected.target_selling_weight} kg target</span>
                    </div>
                  </div>
                </div>

                {/* Chart */}
                <div className="card mb-3">
                  <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ fontWeight: 700 }}>Weight History</h3>
                    <Link to={`/dashboard/batches/${selected.id}`} className="btn btn-primary btn-sm">
                      <Scale size={14} /> Record Weight
                    </Link>
                  </div>
                  <div className="card-body">
                    {chartData.length < 2 ? (
                      <div className="empty-state" style={{ padding: '2rem' }}>
                        <TrendingUp size={32} />
                        <h3>Not enough data</h3>
                        <p>Record at least 2 weight measurements to see the chart</p>
                        <Link to={`/dashboard/batches/${selected.id}`} className="btn btn-primary btn-sm mt-2">
                          <Scale size={14} /> Record Weight Now
                        </Link>
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height={280}>
                        <LineChart data={chartData}>
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--gray-200)" />
                          <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                          <YAxis tick={{ fontSize: 11 }} unit=" kg" />
                          <Tooltip formatter={(v) => `${v} kg`} />
                          <Legend />
                          <Line type="monotone" dataKey="weight" stroke="var(--green-main)" strokeWidth={2.5} dot={{ r: 4 }} name="Avg Weight" />
                          <Line type="monotone" dataKey="target" stroke="var(--orange)" strokeWidth={1.5} strokeDasharray="5 5" dot={false} name="Target" />
                        </LineChart>
                      </ResponsiveContainer>
                    )}
                  </div>
                </div>

                {/* Records table */}
                {growthRecords.length > 0 && (
                  <div className="card">
                    <div className="card-header"><h3 style={{ fontWeight: 700 }}>All Weight Records</h3></div>
                    <div className="table-wrapper">
                      <table>
                        <thead>
                          <tr>
                            <th>#</th>
                            <th>Date</th>
                            <th>Avg Weight (kg)</th>
                            <th>Progress</th>
                            <th>Notes</th>
                          </tr>
                        </thead>
                        <tbody>
                          {[...growthRecords].reverse().map((r, i) => (
                            <tr key={r.id}>
                              <td style={{ color: 'var(--gray-400)' }}>{growthRecords.length - i}</td>
                              <td>{formatDate(r.recorded_date)}</td>
                              <td style={{ fontWeight: 700 }}>{r.avg_weight} kg</td>
                              <td>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                                  <div style={{ flex: 1, height: 6, background: 'var(--gray-200)', borderRadius: 999, overflow: 'hidden' }}>
                                    <div style={{
                                      height: '100%',
                                      width: `${getGrowthProgress(r.avg_weight, selected.target_selling_weight)}%`,
                                      background: 'var(--green-main)',
                                      borderRadius: 999,
                                    }} />
                                  </div>
                                  <span style={{ fontSize: '0.75rem', color: 'var(--gray-400)', minWidth: 32 }}>
                                    {getGrowthProgress(r.avg_weight, selected.target_selling_weight)}%
                                  </span>
                                </div>
                              </td>
                              <td style={{ fontSize: '0.8rem', color: 'var(--gray-400)' }}>{r.notes || '—'}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}
